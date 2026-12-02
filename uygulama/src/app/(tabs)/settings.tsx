import { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import { router } from 'expo-router';
import { Bell, CircleHelp, CreditCard, Download, FileText, Mail, MessageSquare, Palette, PlayCircle, ShieldCheck, UserRound } from 'lucide-react-native';
import { openURL } from 'expo-linking';
import { Header, Screen, Txt } from '@/shared/ui';
import { AppearancePicker } from '@/features/settings/components/AppearancePicker';
import { SettingsDivider, SettingsRow, SettingsSection } from '@/features/settings/components/SettingsUI';
import { useApp, useAppColors } from '@/state/AppContext';
import { space } from '@/shared/theme';
import { remindersSupported } from '@/features/calendar/reminders/deviceReminders';
import { ReminderPermissionOptions } from '@/features/calendar/reminders/ReminderPermissionOptions';
import { ReminderSoundOptions } from '@/features/calendar/reminders/ReminderSoundOptions';
import { useReminderPermissions } from '@/features/calendar/reminders/useReminderPermissions';
import { useAuth } from '@/state/AuthContext';
import { usePremium } from '@/features/premium/PremiumContext';
import { premiumStatusLabels } from '@/features/premium/subscription';

import { supportAddress, supportEmail } from '@/features/settings/support';

export default function SettingsScreen() {
  const colors = useAppColors();
  const { session } = useAuth();
  const premium = usePremium();
  const { preferences, setFollowsDesign, storageError, reminderError } = useApp();
  const [showHelp, setShowHelp] = useState(false);
  const [supportError, setSupportError] = useState(false);
  const reminders = useReminderPermissions();
  const trackColor = { false: colors.line, true: colors.primary };

  const openSupport = async () => {
    setSupportError(false);
    try {
      await openURL(supportEmail('The Day destek talebi'));
    } catch {
      setSupportError(true);
    }
  };

  return <Screen>
    <Header title="Ayarlar" />
    <SettingsSection title="Hesap">
      <SettingsRow icon={UserRound} title={session ? 'Hesabın' : 'Giriş yap veya kayıt ol'} value={session ? undefined : 'Demo'}
        onPress={() => router.push(session ? '/account-settings' : '/account')} />
      <SettingsDivider />
      <SettingsRow icon={CreditCard} title="Abonelik yönetimi"
        value={premium.pending ? 'Ödeme onayı bekleniyor' : premium.demo ? 'Yerel önizleme' :
          premium.checking ? 'Kontrol ediliyor' : premium.verificationError && !premium.canUsePremium ? 'Doğrulama gerekiyor' :
          premium.subscription ? premiumStatusLabels[premium.subscription.status] : 'Ücretsiz plan'}
        onPress={() => router.push('/premium')} />
    </SettingsSection>

    <SettingsSection title="Görünüm">
      <AppearancePicker />
      {preferences.appearance === 'Tasarım' && <>
        <SettingsDivider />
        <SettingsRow icon={Palette} title="Widget renklerini takip et"
          description={preferences.fixedDesign ? 'Uygulamanın mevcut paleti sabit.' : 'Uygulama, aktif widget’ın renklerini kullanır.'}
          trailing={<Switch accessibilityLabel="Widget renklerini takip et"
            value={!preferences.fixedDesign} onValueChange={setFollowsDesign} trackColor={trackColor} />} />
      </>}
    </SettingsSection>

    <SettingsSection title="Takvim ve bildirimler">
      <SettingsRow icon={Bell} title="Etkinlik hatırlatıcıları"
        description={remindersSupported ? 'Tüm gün hatırlatıcıları saat 09:00’da gelir.' : 'Android ve iOS uygulamalarında kullanılabilir.'}
        value={reminders.enabled && reminders.permissions?.notification === 'granted' ? 'Bildirim izni açık' : undefined}
        trailing={<Switch accessibilityLabel="Etkinlik hatırlatıcıları" value={remindersSupported && reminders.enabled}
          disabled={!remindersSupported || reminders.busy}
          onValueChange={enabled => { if (enabled) void reminders.turnOn(); else reminders.disable(); }} trackColor={trackColor} />} />
      {remindersSupported && (reminders.enabled || !!reminders.error) && <View style={styles.permissions}>
        <ReminderPermissionOptions controls={reminders} />
      </View>}
      {reminderError && <Txt accessibilityRole="alert" style={[styles.feedback, { color: colors.danger }]}>
        Hatırlatıcılar planlanamadı. Bildirim iznini kontrol et.
      </Txt>}
      {remindersSupported && <>
        <SettingsDivider />
        <ReminderSoundOptions canTest={reminders.enabled && reminders.permissions?.notification === 'granted' && !reminders.busy} />
      </>}
      <SettingsDivider />
      <SettingsRow icon={Download} title="Takvim içe aktarımı" description="Cihaz takviminden veya ICS dosyasından tek seferlik aktarım."
        onPress={() => router.push('/calendar-import')} />
    </SettingsSection>

    <SettingsSection title="Gizlilik">
      <SettingsRow icon={ShieldCheck} title="Veri ve gizlilik" description="Hesap verileri, cihazda saklanan bilgiler ve izinler."
        onPress={() => router.push('/privacy')} />
      <SettingsDivider />
      <SettingsRow icon={FileText} title="KVKK aydınlatma metni"
        onPress={() => router.push({ pathname: '/privacy', params: { document: 'kvkk' } })} />
    </SettingsSection>

    <SettingsSection title="Genel">
      <SettingsRow icon={PlayCircle} title="Tanıtımı yeniden izle" onPress={() => router.push('/intro')} />
      <SettingsDivider />
      <SettingsRow icon={CircleHelp} title="Yardım ve destek" onPress={() => setShowHelp(current => !current)} />
      {showHelp && <>
        <SettingsRow icon={Mail} title="Destek mesajı yaz" value={supportAddress} onPress={openSupport} />
        {supportError && <Txt accessibilityRole="alert" style={[styles.feedback, { color: colors.danger }]}>
          E-posta uygulaması açılamadı. {supportAddress} adresine e-posta gönderebilirsin.
        </Txt>}
      </>}
      <SettingsDivider />
      <SettingsRow icon={MessageSquare} title="Geri bildirim" onPress={() => router.push('/feedback')} />
    </SettingsSection>
    {storageError && <Txt accessibilityRole="alert" style={{ color: colors.danger }}>
      Tercihler cihaz belleğine kaydedilemedi. Uygulamayı yeniden açtığında korunmayabilir.
    </Txt>}
  </Screen>;
}

const styles = StyleSheet.create({
  feedback: { marginTop: space.sm },
  permissions: { gap: space.sm, marginTop: space.sm },
});
