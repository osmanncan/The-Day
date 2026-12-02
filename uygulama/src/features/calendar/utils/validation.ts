import { dateKey, fromKey } from '@/features/calendar/utils/date';
import type { CalendarEvent } from '@/features/calendar/types';
export function isEventDate(date: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(fromKey(date).getTime()) && dateKey(fromKey(date)) === date;
}

export function isEventTime(time: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
}

export function isCalendarEvent(value: unknown): value is CalendarEvent {
  if (!value || typeof value !== 'object') return false;
  const event = value as Partial<CalendarEvent>;
  const optionalDate = (date: unknown) => date === undefined || typeof date === 'string' && isEventDate(date);
  return typeof event.id === 'string' && event.id.length > 0 && event.id.length <= 128
    && typeof event.title === 'string' && typeof event.date === 'string' && isEventDate(event.date)
    && typeof event.start === 'string' && isEventTime(event.start) && typeof event.end === 'string' && isEventTime(event.end)
    && typeof event.allDay === 'boolean' && typeof event.note === 'string' && typeof event.reminder === 'string'
    && typeof event.color === 'string' && ['Tekrarlama yok', 'Her gün', 'Her hafta', 'Her ay'].includes(event.repeat ?? '')
    && optionalDate(event.repeatUntil) && optionalDate(event.endDate) && (!event.endDate || event.endDate >= event.date)
    && (event.completed === undefined || typeof event.completed === 'boolean')
    && [event.skippedDates, event.completedDates].every(days => days === undefined || Array.isArray(days)
      && days.every(day => typeof day === 'string' && isEventDate(day)));
}

export function validateEvent(title: string, date: string, start: string, end: string, allDay: boolean, endDate = date): string | null {
  if (!title.trim()) return 'Etkinliğine bir başlık ekle.';
  if (!isEventDate(date)) return 'Geçerli bir tarih seç.';
  if (!allDay && (!isEventTime(start) || !isEventTime(end))) return 'Başlangıç ve bitiş saatlerini seç.';
  if (!isEventDate(endDate) || endDate < date) return 'Bitiş tarihi başlangıç tarihinde veya sonrasında olmalı.';
  if (!allDay && endDate === date && end <= start) return 'Bitiş saati başlangıçtan sonra olmalı.';
  return null;
}
