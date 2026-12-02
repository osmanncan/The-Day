import { CryptoDigestAlgorithm, digestStringAsync } from 'expo-crypto';
import type { CalendarEvent } from '@/features/calendar/types';
import { dateKey, shiftDay } from '@/features/calendar/utils/date';
import { isCalendarEvent } from '@/features/calendar/utils/validation';

export class CalendarImportError extends Error {}

export function importWindow() {
  const now = new Date();
  return {
    start: new Date(now.getFullYear() - 1, now.getMonth(), now.getDate()),
    end: new Date(now.getFullYear() + 2, now.getMonth(), now.getDate() + 1),
  };
}

type SourceEvent = { key: string; title?: string | null; note?: string | null; start: Date; end: Date; allDay?: boolean; startDay?: string; endDay?: string };
const time = (date: Date) => `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;

export async function normalizeImport(event: SourceEvent): Promise<CalendarEvent | null> {
  if (!Number.isFinite(event.start.getTime()) || !Number.isFinite(event.end.getTime()) || event.end < event.start) return null;
  const allDay = event.allDay ?? false;
  const date = event.startDay ?? dateKey(event.start);
  const exclusiveEnd = event.endDay ?? dateKey(event.end);
  const endDate = allDay && exclusiveEnd > date ? shiftDay(exclusiveEnd, -1) : exclusiveEnd;
  const id = `import-${await digestStringAsync(CryptoDigestAlgorithm.SHA256, event.key)}`;
  const result: CalendarEvent = {
    id, title: event.title?.trim().slice(0, 100) || 'Adsız etkinlik', note: event.note?.slice(0, 2000) ?? '',
    date, endDate: endDate > date ? endDate : undefined, allDay,
    start: allDay ? '00:00' : time(event.start), end: allDay ? '23:59' : time(event.end),
    repeat: 'Tekrarlama yok', reminder: 'Hatırlatma yok', color: '#637D72',
  };
  return isCalendarEvent(result) ? result : null;
}

export function newImportEvents(existing: readonly CalendarEvent[], candidates: readonly CalendarEvent[]) {
  const seen = new Set(existing.map(event => event.id));
  return candidates.filter(event => {
    if (seen.has(event.id)) return false;
    seen.add(event.id);
    return true;
  });
}

export function checkImportSize(events: readonly CalendarEvent[]) {
  if (events.length > 3000 || JSON.stringify(events).length > 450_000) {
    throw new CalendarImportError('Bu aktarım çok büyük. Daha az takvim seç veya daha küçük bir ICS dosyası kullan.');
  }
}
