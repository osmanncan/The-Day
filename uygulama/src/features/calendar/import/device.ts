import { PermissionsAndroid, Platform } from 'react-native';
import { isRunningInExpoGo, requireOptionalNativeModule } from 'expo';
import type { CalendarEvent } from '@/features/calendar/types';
import { CalendarImportError, checkImportSize, importWindow, normalizeImport } from './normalize';

export type SourceCalendar = { id: string; title: string; source: string };
export const deviceCalendarAvailable = !isRunningInExpoGo() && !!requireOptionalNativeModule('CalendarNext');

export async function getDeviceCalendars(): Promise<SourceCalendar[]> {
  const calendar = await import('expo-calendar');
  let granted;
  if (Platform.OS === 'android') {
    const permission = PermissionsAndroid.PERMISSIONS.READ_CALENDAR;
    granted = await PermissionsAndroid.check(permission)
      || await PermissionsAndroid.request(permission) === PermissionsAndroid.RESULTS.GRANTED;
  } else {
    const permission = await calendar.getCalendarPermissions();
    granted = permission.granted || (permission.canAskAgain && (await calendar.requestCalendarPermissions()).granted);
  }
  if (!granted) throw new CalendarImportError('Takvim izni verilmedi. Cihaz ayarlarından erişimi açabilir veya ICS dosyası seçebilirsin.');
  return (await calendar.getCalendars(calendar.EntityTypes.EVENT)).map(item => ({
    id: item.id, title: item.title, source: item.source?.name ?? '',
  }));
}

export async function readDeviceCalendars(ids: string[]): Promise<CalendarEvent[]> {
  const calendar = await import('expo-calendar');
  const { start, end } = importWindow();
  const entries = await calendar.listEvents(ids, start, end);
  if (entries.length > 3000) throw new CalendarImportError('Bu aktarım çok büyük. Daha az takvim seç.');
  const results: CalendarEvent[] = [];
  for (const entry of entries) {
    if (String(entry.status).toLowerCase() === 'canceled' || String(entry.status).toLowerCase() === 'cancelled') continue;
    const start = new Date(entry.startDate), end = new Date(entry.endDate);
    const useUtcDay = Platform.OS === 'android' && entry.allDay;
    const occurrence = entry.originalStartDate ?? (entry.recurrenceRule ? entry.startDate : null);
    const event = await normalizeImport({
      key: JSON.stringify(['device', Platform.OS, entry.calendarId, entry.id, occurrence && new Date(occurrence).getTime()]),
      title: entry.title, note: entry.notes, start, end, allDay: entry.allDay,
      startDay: useUtcDay && Number.isFinite(start.getTime()) ? start.toISOString().slice(0, 10) : undefined,
      endDay: useUtcDay && Number.isFinite(end.getTime()) ? end.toISOString().slice(0, 10) : undefined,
    });
    if (event) results.push(event);
  }
  checkImportSize(results);
  return results;
}
