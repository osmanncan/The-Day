export const reminderSounds = {
  default: { title: 'Sistem sesi', file: 'default', channel: 'calendar-reminders' },
  chime: { title: 'Çan', file: 'the_day_chime.wav', channel: 'calendar-reminders-chime-v2' },
  breeze: { title: 'Esinti', file: 'the_day_breeze.wav', channel: 'calendar-reminders-breeze-v2' },
  silent: { title: 'Sessiz', file: null, channel: 'calendar-reminders-silent' },
} as const;

export type ReminderSound = keyof typeof reminderSounds;

export function hasPackagedReminderSounds(nativeVersion: string | null | undefined) {
  const match = nativeVersion?.match(/^(\d+)\.(\d+)\.(\d+)$/);
  // 0.1.1 is the first native binary guaranteed to contain the sounds.
  if (!match) return false;
  const [major, minor, patch] = match.slice(1).map(Number);
  return major > 0 || minor > 1 || (minor === 1 && patch >= 1);
}

export function effectiveReminderSound(sound: ReminderSound, customAvailable: boolean): ReminderSound {
  return customAvailable || sound === 'silent' || sound === 'default' ? sound : 'default';
}

export function isReminderSound(value: unknown): value is ReminderSound {
  return typeof value === 'string' && Object.hasOwn(reminderSounds, value);
}
