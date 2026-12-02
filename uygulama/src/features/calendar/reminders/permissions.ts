export type ReminderPermissions = {
  notification: 'granted' | 'ask' | 'settings';
  exactAlarm: 'granted' | 'ask' | 'unavailable' | null;
};
