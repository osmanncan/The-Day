import { useState } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Check, Plus, ChevronRight, ImagePlus, LayoutGrid, X } from 'lucide-react-native';
import { Button, Card, Header, IconButton, Screen, Txt } from '@/shared/ui';
import { useCalendarPhoto } from '@/features/calendar/photo/CalendarPhotoContext';
import { SettingsRow } from '@/features/settings/components/SettingsUI';
import { SizedWidgetPreview } from '@/features/widgets/components/SizedWidgetPreview';
import { SavedWidgetCard } from '@/features/widgets/components/SavedWidgetCard';
import { widgets } from '@/features/widgets/data/templates';
import { resolveWidgetSize, type WidgetTemplate } from '@/features/widgets/types';
import { useApp, useAppColors } from '@/state/AppContext';
import { type AppColors, space, type } from '@/shared/theme';
import { usePremium } from '@/features/premium/PremiumContext';
import { canRequestHomeWidget, homeWidgetSupported, requestHomeWidget } from '@/features/widgets/nativeHome/syncHomeWidget';

export default function MyWidgetsScreen() {
  const colors = useAppColors();
  const styles = createStyles(colors);
  const { saved, active, activateWidget, storageError, events, widgetSizes } = useApp();
  const { photo } = useCalendarPhoto();
  const { canUsePremium: premium } = usePremium();
  const { applied } = useLocalSearchParams<{ applied?: string }>();
  const { width, fontScale } = useWindowDimensions();
  const [selectedMessage, setSelectedMessage] = useState<string | null>(null);
  const [pinHelp, setPinHelp] = useState(false);
  const collection = [...new Set([active, ...saved])]
    .map(id => widgets.find(template => template.id === id))
    .filter((template): template is WidgetTemplate => !!template);
  const current = collection.find(template => template.id === active);
  const currentSize = current ? resolveWidgetSize(current, widgetSizes?.[current.id]) : 'Küçük';
  const previewWidth = Math.max(120, Math.min(Math.min(width, 700) - 96, 300));
  const stacked = width < 360 || fontScale > 1.3;
  const messageId = selectedMessage ?? applied;
  const showMessage = !!current && messageId === current.id;
  const explore = () => router.push('/explore');
  const open = (id: string) => router.push({ pathname: '/design/[id]', params: { id } });
  const dismissMessage = () => {
    setSelectedMessage(null);
    router.setParams({ applied: undefined });
  };
  const select = (id: string) => {
    if (id === active) return;
    if (!activateWidget(id)) return;
    router.setParams({ applied: undefined });
    setSelectedMessage(id);
  };

  return (
    <Screen>
      <Header title="Senin seçtiklerin." subtitle="WIDGET’LARIM"
        right={<IconButton icon={Plus} label="Yeni tasarım keşfet" onPress={explore} />} />

      {showMessage && (
        <View accessibilityRole="alert" style={styles.notice}>
          <Check size={20} strokeWidth={2.2} color={colors.primary} />
          <Txt style={styles.noticeText}>{current.name} seçildi.</Txt>
          <Pressable accessibilityRole="button" accessibilityLabel="Tasarım seçimi mesajını kapat"
            onPress={dismissMessage} style={styles.dismiss}>
            <X size={19} color={colors.primary} />
          </Pressable>
        </View>
      )}

      <Card style={styles.photo}>
        <SettingsRow icon={ImagePlus} title={premium && photo ? 'Başlık fotoğrafını düzenle' : 'Takvim başlığına fotoğraf ekle'}
          description={photo && !premium ? 'Cihazdaki fotoğrafın saklanıyor.' : 'Galerinden seç ve başlık çerçevesine yerleştir.'} value="Premium"
          onPress={() => router.push('/calendar-photo')} />
      </Card>

      {current ? (
        <>
          <View style={styles.sectionHeading}>
            <Txt accessibilityRole="header" style={styles.sectionTitle}>Aktif tasarım</Txt>
            <View style={styles.status}><Check size={14} strokeWidth={2.5} color={colors.primary} /><Txt style={styles.statusText}>{currentSize}</Txt></View>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={`${current.name} aktif tasarımını incele`}
            onPress={() => open(current.id)} style={({ pressed }) => [styles.hero, pressed && styles.pressed]}>
            <View pointerEvents="none">
              <SizedWidgetPreview template={current} size={currentSize} width={currentSize === 'Küçük' ? Math.min(previewWidth, 156) : previewWidth}
                date={new Date()} events={events} />
            </View>
            <View style={styles.heroCaption}>
              <View style={styles.heroText}>
                <Txt style={styles.heroTitle}>{current.name}</Txt>
                <Txt style={styles.description}>{current.category} koleksiyonu</Txt>
              </View>
              <View style={styles.detailButton}><ChevronRight size={23} strokeWidth={2.3} color={colors.primary} /></View>
            </View>
          </Pressable>
          <Txt style={styles.previewNote}>{homeWidgetSupported
            ? 'Ana ekranın widget menüsünden The Day’i ekle. Widget, seçili tasarımın renkleriyle tarihi ve etkinlik sayısını gösterir.'
            : 'Telefonun ana ekran widget’ını Android veya iOS cihaz derlemesinde ekleyebilirsin.'}</Txt>
          {canRequestHomeWidget && <Button title="Ana ekrana widget ekle" icon={LayoutGrid} secondary onPress={() => {
            void requestHomeWidget().then(accepted => setPinHelp(!accepted)).catch(() => setPinHelp(true));
          }} />}
          {pinHelp && <Txt style={styles.previewNote}>Ana ekranda boş bir yere basılı tut. Widget’lar menüsünden The Day’i seç.</Txt>}
        </>
      ) : (
        <Card style={styles.empty}>
          <LayoutGrid size={30} color={colors.primary} />
          <Txt style={styles.sectionTitle}>{collection.length ? 'Bir tasarım seç.' : 'Koleksiyonuna bir başlangıç.'}</Txt>
          <Txt style={styles.description}>{collection.length ? 'Aşağıdan kullanmak istediğin tasarımı etkinleştir.' : 'Beğendiğin tasarımları seçtiğinde burada göreceksin.'}</Txt>
        </Card>
      )}

      {storageError && <Txt accessibilityRole="alert" style={styles.error}>Seçimin bu oturumda uygulanır; cihaz belleğine kaydedilemediği için yeniden açıldığında korunmayabilir.</Txt>}

      <View style={[styles.sectionHeading, styles.collectionHeading]}>
        <Txt accessibilityRole="header" style={styles.sectionTitle}>Koleksiyonun</Txt>
        <Txt style={styles.description}>{collection.length} tasarım</Txt>
      </View>
      {collection.map(template => (
          <SavedWidgetCard key={template.id} template={template} active={active === template.id}
            locked={template.premium && !premium} events={events} stacked={stacked}
            onOpen={() => open(template.id)} onActivate={() => template.premium && !premium ? router.push('/premium') : select(template.id)} />
      ))}
      <View style={styles.exploreButton}><Button title="Yeni bir tasarım keşfet" icon={Plus} secondary onPress={explore} /></View>
    </Screen>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  notice: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.soft,
    borderRadius: 16, paddingLeft: space.lg, marginBottom: space.xl },
  noticeText: { flex: 1, fontFamily: type.medium, color: colors.primary, fontSize: 14 },
  dismiss: { width: 44, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  photo: { marginBottom: space.xl, padding: space.md },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: space.sm, marginBottom: space.lg },
  sectionTitle: { fontFamily: type.bold, fontSize: 17, lineHeight: 25 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.soft, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  statusText: { fontSize: 12, color: colors.primary, fontFamily: type.medium },
  hero: { padding: space.xl, backgroundColor: colors.soft, borderRadius: 24, alignItems: 'center' },
  heroCaption: { flexDirection: 'row', alignItems: 'center', width: '100%', gap: space.md, marginTop: space.xl },
  heroText: { flex: 1 },
  heroTitle: { fontFamily: type.editorial, fontSize: 25, lineHeight: 34 },
  description: { color: colors.muted, fontSize: 13, lineHeight: 21 },
  detailButton: { width: 44, height: 44, borderRadius: 16, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  previewNote: { color: colors.muted, fontSize: 12, lineHeight: 19, marginTop: space.md },
  collectionHeading: { marginTop: space.xl },
  exploreButton: { marginTop: space.md },
  pressed: { opacity: 0.7 },
  empty: { alignItems: 'center', gap: space.md, paddingVertical: space.xl },
  error: { color: colors.danger, fontSize: 13, marginTop: space.md },
});
