import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Bell, Volume2 } from 'lucide-react-native';
import { SettingsChoice, SettingsRow } from '@/features/settings/components/SettingsUI';
import { space } from '@/shared/theme';
import { Button, Txt } from '@/shared/ui';
import { useApp, useAppColors } from '@/state/AppContext';
import { customReminderSoundsAvailable, listenForReminderTest, scheduleReminderTest } from './deviceReminders';
import { effectiveReminderSound, isReminderSound, reminderSounds } from './sounds';

const options = Object.keys(reminderSounds).filter(isReminderSound)
  .filter(option => effectiveReminderSound(option, customReminderSoundsAvailable) === option);

export function ReminderSoundOptions({ canTest }: { canTest: boolean }) {
  const { preferences, setPreferences } = useApp();
  const colors = useAppColors();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const pending = useRef(false);
  const sound = effectiveReminderSound(preferences.reminderSound ?? 'default', customReminderSoundsAvailable);

  useEffect(() => listenForReminderTest(received => {
    if (isReminderSound(received)) setStatus(`Test bildirimi alındı · ${reminderSounds[received].title}`);
  }), []);

  async function test() {
    if (!canTest || pending.current) return;
    pending.current = true;
    setBusy(true);
    setStatus('');
    try {
      const scheduled = await scheduleReminderTest(sound);
      setStatus(scheduled
        ? 'Test bildirimi 5 saniye sonrasına planlandı. Bildirim panelini kontrol et.'
        : 'Test bildirimi planlanamadı. Cihazın bildirim ayarlarını kontrol et.');
    } catch {
      setStatus('Test bildirimi planlanamadı. Tekrar dene.');
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return <View style={styles.options}>
    <SettingsRow icon={Volume2} title="Hatırlatma sesi" description="Sessiz seçeneğinde bildirim panelinde görünür." />
    <View style={styles.choices}>
      {options.map(option => <SettingsChoice key={option} title={reminderSounds[option].title}
        selected={sound === option} onPress={() => { setStatus(''); setPreferences({ reminderSound: option }); }} />)}
    </View>
    {!customReminderSoundsAvailable && <Txt style={{ color: colors.muted }}>
      Çan ve Esinti için güncel The Day uygulamasını yükle.
    </Txt>}
    <Button title="Test bildirimi gönder" icon={Bell} secondary disabled={busy || !canTest} onPress={() => void test()} />
    {!!status && <Txt accessibilityLiveRegion="polite" style={{ color: colors.muted }}>{status}</Txt>}
    {!canTest && <Txt style={{ color: colors.muted }}>Denemek için hatırlatıcıları açıp bildirim izni ver.</Txt>}
  </View>;
}

const styles = StyleSheet.create({
  options: { gap: space.md },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
