import type { CalendarEvent } from '@/features/calendar/types';
import type { ReminderPermissions } from './permissions';
import type { ReminderSound } from './sounds';

export const remindersSupported = false;
export const customReminderSoundsAvailable = false;
export async function getReminderPermissions(_sound: ReminderSound): Promise<ReminderPermissions> { return { notification: 'settings', exactAlarm: null }; }
export const requestReminderPermission = getReminderPermissions;
export const requestExactReminderPermission = getReminderPermissions;
export async function syncDeviceReminders(_events: readonly CalendarEvent[], _enabled: boolean, _sound: ReminderSound, _signedOut?: boolean) {}
export async function scheduleReminderTest(_sound: ReminderSound) { return false; }
export function listenForReminderTest(_onReceived: (sound: unknown) => void) { return () => {}; }
