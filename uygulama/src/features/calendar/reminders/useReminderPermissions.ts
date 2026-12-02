import { useCallback, useRef, useState } from 'react';
import { AppState, Linking } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useApp } from '@/state/AppContext';
import {
  getReminderPermissions, remindersSupported, requestExactReminderPermission, requestReminderPermission,
} from './deviceReminders';
import type { ReminderPermissions } from './permissions';

export function useReminderPermissions() {
  const { preferences, setPreferences, refreshReminders } = useApp();
  const [permissions, setPermissions] = useState<ReminderPermissions | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false);
  const readId = useRef(0);
  const permissionHandled = preferences.notificationPermissionHandled || preferences.notifications;
  const sound = preferences.reminderSound ?? 'default';

  useFocusEffect(useCallback(() => {
    if (!remindersSupported) return;
    const read = async () => {
      if (inFlight.current) return;
      const id = ++readId.current;
      try {
        const next = await getReminderPermissions(sound);
        if (id !== readId.current) return;
        setPermissions(next);
      } catch {
        if (id === readId.current) setError('Bildirim izinleri okunamadı.');
      }
    };
    void read();
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') void read();
    });
    return () => {
      readId.current++;
      subscription.remove();
    };
  }, [sound]));

  const run = async (action: () => Promise<void>, failure: string) => {
    if (!remindersSupported || inFlight.current) return;
    inFlight.current = true;
    readId.current++;
    setBusy(true);
    setError('');
    try {
      await action();
    } catch {
      setError(failure);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  const enable = () => run(async () => {
    setPreferences({ notificationPermissionHandled: true });
    const next = await requestReminderPermission(sound);
    setPermissions(next);
    setPreferences({ notifications: true });
    refreshReminders();
  }, 'Bildirim izni istenemedi. Tekrar dene.');

  const turnOn = () => {
    if (!permissionHandled) return enable();
    setPreferences({ notifications: true });
  };

  const openSettings = () => run(async () => {
    setPreferences({ notifications: true, notificationPermissionHandled: true });
    await Linking.openSettings();
  }, 'Cihaz ayarları açılamadı.');

  const requestExact = () => run(async () => {
    setPermissions(await requestExactReminderPermission(sound));
    refreshReminders();
  }, 'Tam zamanlı hatırlatma ayarları açılamadı.');

  return {
    permissions, busy, error, enabled: preferences.notifications, enable, turnOn, openSettings, requestExact,
    offerFirstPermission: () => { if (!permissionHandled) void enable(); },
    disable: () => { setError(''); setPreferences({ notifications: false, notificationPermissionHandled: true }); },
  };
}
