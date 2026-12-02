import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { openURL } from 'expo-linking';
import { router, useFocusEffect } from 'expo-router';
import { CalendarDays, CreditCard, ImagePlus, RefreshCw, ShieldCheck } from 'lucide-react-native';
import { Button, Card, Header, Screen, Txt } from '@/shared/ui';
import { SettingsChoice, SettingsRow } from '@/features/settings/components/SettingsUI';
import { usePremium } from '@/features/premium/PremiumContext';
import { grantsPremium, premiumPlans, premiumStatusLabels, storeManageUrl, type PlanId, type StorePrices } from '@/features/premium/subscription';
import { widgets } from '@/features/widgets/data/templates';
import { useAppColors } from '@/state/AppContext';
import { space, type } from '@/shared/theme';

const freeDesigns = widgets.filter(widget => !widget.premium).length;
const paidDesigns = widgets.length - freeDesigns;
const lira = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' });
const dayFormat = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
const outcomes = {
  confirmed: 'Premium bu hesapta doğrulandı. Fotoğraf ve Premium tasarımlar kullanıma açık.',
  pending: 'Google Play işlemi doğruluyor. Onay tamamlandığında Premium bu hesapta açılır.',
  canceled: 'Satın alma ekranı kapatıldı. Planın değişmedi.',
  already_owned: 'Google Play’de bu abonelik zaten var. İlk satın aldığın The Day hesabında geri yüklemeyi dene.',
  wrong_account: 'Bu abonelik başka bir The Day hesabına bağlı. İlk satın aldığın hesapla giriş yap.',
  not_found: 'Bu hesap için doğrulanmış abonelik bulunamadı. Google Play hesabını kontrol et.',
  failed: 'İşlem tamamlanamadı. Google Play’deki işlemi kontrol et ve gerekirse satın alımları geri yükle.',
  blocked: 'İşlem şu anda başlatılamadı. Abonelik durumunu yenile ve tekrar dene.',
} as const;

export default function PremiumScreen() {
  const premium = usePremium();
  const palette = useAppColors();
  const { loadPrices, refresh, storeEnabled, subscription } = premium;
  const [selected, setSelected] = useState<PlanId>('monthly');
  const [prices, setPrices] = useState<StorePrices>({});
  const [pricesError, setPricesError] = useState(false);
  const [loadingPrices, setLoadingPrices] = useState(storeEnabled);
  const [message, setMessage] = useState('');
  const plan = premiumPlans.find(option => option.id === selected) ?? premiumPlans[1];
  const price = prices[plan.id];
  const annual = prices.yearly;
  const monthly = prices.monthly;
  const savings = annual && monthly && annual.currency === monthly.currency
    ? Math.floor((1 - annual.price / (monthly.price * 12)) * 100) : 0;
  const verifiedPlan = premiumPlans.find(item => item.id === subscription?.plan);
  const expires = subscription?.expiresAt ? dayFormat.format(new Date(subscription.expiresAt)) : null;
  const inGoodStanding = subscription && grantsPremium(subscription.status);
  const checkingRequired = !!inGoodStanding && !premium.canUsePremium;
  const showOffers = (premium.demo || !premium.canUsePremium) && subscription?.status !== 'past_due';

  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));

  useEffect(() => {
    if (!storeEnabled) return;
    let mounted = true;
    loadPrices().then(result => { if (mounted) setPrices(result); })
      .catch(() => { if (mounted) { setPrices({}); setPricesError(true); } })
      .finally(() => { if (mounted) setLoadingPrices(false); });
    return () => { mounted = false; };
  }, [loadPrices, storeEnabled]);

  async function retry() {
    setMessage('');
    if (storeEnabled) {
      setPricesError(false);
      setLoadingPrices(true);
      void loadPrices().then(setPrices).catch(() => { setPrices({}); setPricesError(true); }).finally(() => setLoadingPrices(false));
    }
    await refresh(true);
  }

  async function manage() {
    try { await openURL(storeManageUrl); }
    catch { setMessage('Google Play abonelik sayfası açılamadı. Play Store → Ödemeler ve abonelikler bölümünü kullan.'); }
  }

  const purchase = async () => {
    if (price) setMessage(outcomes[await premium.buy(plan.id, price.formatted)]);
  };

  return <Screen>
    <Header title="The Day Premium" back />
    <Card style={styles.card}>
      <SettingsRow icon={CalendarDays} title="Ücretsiz plan"
        description={freeDesigns + ' tasarım, takvim, etkinlikler, hatırlatıcılar ve hesap eşitleme.'} />
      <SettingsRow icon={ImagePlus} title="Premium"
        description={paidDesigns + ' ek tasarım ve takvim başlığında kendi fotoğrafın. Tüm dönemlerde aynı özellikler.'} />
    </Card>

    {(premium.demo || subscription || premium.checking || premium.verificationError || premium.pending) && <Card style={styles.card}>
      <Txt accessibilityRole="header" style={styles.heading}>Abonelik durumun</Txt>
      <Txt accessibilityLiveRegion="polite" style={styles.status}>
        {premium.demo ? 'Yerel önizleme' : premium.pending ? 'Ödeme onayı bekleniyor' :
          checkingRequired ? 'Abonelik yeniden doğrulanıyor' :
          subscription ? premiumStatusLabels[subscription.status] :
          premium.checking ? 'Abonelik kontrol ediliyor…' : 'Abonelik doğrulanamadı'}
      </Txt>
      {verifiedPlan && <Txt>{verifiedPlan.title} plan</Txt>}
      {premium.canUsePremium && !premium.demo && expires && <Txt>
        {subscription?.status === 'canceled' ? 'Kullanım bitişi ' : subscription?.status === 'grace' ? 'Ödemeyi güncellemek için son gün ' : 'Sonraki yenileme '}
        {expires}
      </Txt>}
      {subscription?.status === 'canceled' && <Txt>Otomatik yenileme kapalı. Ödediğin dönem boyunca Premium açık kalır.</Txt>}
      {subscription?.status === 'grace' && <Txt>Google Play ödeme yöntemini güncelleyene kadar geçici erişim açık.</Txt>}
      {subscription?.status === 'past_due' && <Txt>Ödeme tamamlanana kadar ücretsiz plan açık. Ödeme yöntemini Google Play’den güncelleyebilirsin.</Txt>}
      {premium.verificationError && <Txt style={{ color: palette.muted }}>Güncel abonelik durumu alınamadı. Bağlantını kontrol edip tekrar dene.</Txt>}
    </Card>}

    {showOffers && <>
      <Txt accessibilityRole="header" style={styles.heading}>Abonelik dönemleri</Txt>
      <View style={styles.choices}>
        {premiumPlans.map(option => <SettingsChoice key={option.id}
          title={option.title + (prices[option.id] ? ' · ' + prices[option.id]?.formatted : '')}
          selected={selected === option.id} onPress={() => setSelected(option.id)} />)}
      </View>
      <Card style={styles.card}>
        <Txt style={styles.status}>{plan.title} Premium</Txt>
        <Txt style={[styles.price, { color: palette.primary }]}>{price?.formatted ?? lira.format(plan.targetPrice)} / {plan.period}</Txt>
        {price
          ? <Txt>Ödeme Google Play üzerinden alınır. Abonelik iptal edilene kadar her {plan.period} otomatik yenilenir.</Txt>
          : <Txt style={{ color: palette.muted }}>Türkiye için hedef fiyat. Ödeme açıldığında Google Play’in gösterdiği fiyat geçerli olacak.</Txt>}
        {plan.id === 'yearly' && savings > 0 && <Txt>Aylık planın 12 ödemesine göre %{savings} daha düşük yıllık toplam.</Txt>}
        {loadingPrices && <Txt accessibilityLiveRegion="polite">Google Play fiyatları yükleniyor…</Txt>}
        {pricesError && <Txt accessibilityRole="alert">Google Play fiyatları alınamadı. Biraz sonra tekrar dene.</Txt>}
        {!storeEnabled && <Txt style={{ color: palette.muted }}>Satın alma için Google Play bağlantısı gereklidir.</Txt>}
        <Button title={premium.busy === 'purchase' ? 'Google Play açılıyor…' : price ? 'Google Play ile abone ol' : 'Satın alma şu anda kapalı'}
          icon={CreditCard} disabled={!price || !premium.canBuy || !!premium.busy || loadingPrices} onPress={() => void purchase()} />
      </Card>
    </>}

    <Card style={styles.card}>
      <Txt style={styles.heading}>Yenileme ve iptal</Txt>
      <Txt>Google Play’den iptal edince otomatik yenileme durur. Ödediğin dönem boyunca Premium devam eder. Dönem bitince ücretsiz plana dönersin. Etkinliklerin silinmez. Cihazındaki fotoğraf ve kaydettiğin Premium tasarımlar saklanır.</Txt>
      {(storeEnabled || !!verifiedPlan) && <Button title="Google Play’de aboneliği yönet" secondary icon={CreditCard}
        onPress={() => void manage()} />}
      {storeEnabled && <Button title={premium.busy === 'restore' ? 'Kontrol ediliyor…' : 'Satın alımları geri yükle'}
        icon={RefreshCw} secondary disabled={!!premium.busy} onPress={() => void premium.restore().then(result => setMessage(outcomes[result]))} />}
      {(storeEnabled || premium.verificationError) && <Button title="Durumu yenile" icon={RefreshCw} secondary
        disabled={!!premium.busy || loadingPrices || premium.checking} onPress={() => void retry()} />}
      <Button title="Gizlilik ve veri bilgileri" icon={ShieldCheck} secondary onPress={() => router.push('/privacy')} />
      {!!message && <Txt accessibilityLiveRegion="polite" style={{ color: palette.muted }}>{message}</Txt>}
    </Card>
  </Screen>;
}

const styles = StyleSheet.create({
  card: { gap: space.md, marginBottom: space.lg },
  heading: { fontSize: 17, lineHeight: 24, fontFamily: type.bold },
  status: { fontSize: 16, fontFamily: type.bold },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginVertical: space.md },
  price: { fontSize: 30, lineHeight: 38, fontFamily: type.editorial },
});
