import { Bell, Clock3, Settings2 } from 'lucide-react-native';
import { Button, Txt } from '@/shared/ui';
import { useAppColors } from '@/state/AppContext';
import { remindersSupported } from './deviceReminders';
import type { useReminderPermissions } from './useReminderPermissions';

export function ReminderPermissionOptions({ controls, inEvent = false }: {
  controls: ReturnType<typeof useReminderPermissions>; inEvent?: boolean;
}) {
  const colors = useAppColors();
  const { permissions, busy, enabled, error, enable, turnOn, openSettings, requestExact } = controls;
  if (!remindersSupported) return inEvent ? <Txt style={{ color: colors.muted }}>Cihaz hatırlatıcıları Android ve iOS’ta çalışır.</Txt> : null;

  const notification = permissions?.notification;
  const exact = permissions?.exactAlarm;
  return <>
    {(enabled || inEvent) && notification !== 'granted' && <>
      <Txt style={{ color: colors.muted }}>Hatırlatma göndermek için cihazın bildirim izni gerekiyor.</Txt>
      {notification === 'settings'
        ? <Button title="Cihaz ayarlarını aç" icon={Settings2} secondary disabled={busy} onPress={openSettings} />
        : <Button title="Bildirim izni ver" icon={Bell} secondary disabled={busy} onPress={enable} />}
    </>}
    {inEvent && !enabled && notification === 'granted' &&
      <Button title="Hatırlatıcıları aç" icon={Bell} secondary disabled={busy} onPress={turnOn} />}
    {!inEvent && enabled && notification === 'granted' && exact === 'ask' && <>
      <Txt style={{ color: colors.muted }}>Bu izin kapalıyken hatırlatma seçtiğin saatten sonra gelebilir.</Txt>
      <Button title="Tam zamanlı hatırlatma izni" icon={Clock3} secondary disabled={busy} onPress={requestExact} />
    </>}
    {!inEvent && enabled && notification === 'granted' && exact === 'unavailable' &&
      <Txt style={{ color: colors.muted }}>Android hatırlatmayı yaklaşık zamanda gönderebilir.</Txt>}
    {!inEvent && enabled && notification === 'granted' && exact === 'granted' &&
      <Txt style={{ color: colors.muted }}>Tam zamanlı hatırlatma izni açık.</Txt>}
    {!!error && <Txt accessibilityRole="alert" style={{ color: colors.danger }}>{error}</Txt>}
  </>;
}
