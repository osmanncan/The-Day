import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import type { CalendarEvent } from '@/features/calendar/types';
import { remindersSupported, syncDeviceReminders } from './deviceReminders';
import type { ReminderSound } from './sounds';

export function useDeviceReminders(events: readonly CalendarEvent[], enabled: boolean, sound: ReminderSound, ready: boolean, signedOut: boolean) {
  const [error, setError] = useState(false);
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision(value => value + 1), []);
  useEffect(() => {
    if (!ready || !remindersSupported) return;
    let active = true;
    const sync = () => {
      syncDeviceReminders(events, enabled, sound, signedOut).then(() => {
        if (active) setError(false);
      }).catch(() => { if (active) setError(true); });
    };
    sync();
    const resume = AppState.addEventListener('change', status => { if (status === 'active') sync(); });
    const timer = setInterval(sync, 30 * 60 * 1000);
    return () => { active = false; resume.remove(); clearInterval(timer); };
  }, [events, enabled, sound, ready, revision, signedOut]);
  return { error, refresh };
}
