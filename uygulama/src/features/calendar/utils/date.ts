import { CalendarEvent } from '@/features/calendar/types';
export const dateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
export const fromKey = (key: string) => new Date(`${key}T12:00:00`);
export const monthLabel = (date: Date) => date.toLocaleDateString('tr-TR', { month: 'long' });
export function monthDays(month: Date): (Date | null)[] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7;
  const days: (Date | null)[] = Array.from({ length: offset }, () => null);
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  for (let d = 1; d <= count; d++) days.push(new Date(month.getFullYear(), month.getMonth(), d));
  while (days.length % 7) days.push(null);
  return days;
}
export function startsOn(event: CalendarEvent, key: string) {
  if (key < event.date) return false;
  if (event.repeat !== 'Tekrarlama yok' && (event.skippedDates?.includes(key) || (event.repeatUntil && key > event.repeatUntil))) return false;
  if (event.date === key) return true;
  const date = fromKey(key), origin = fromKey(event.date);
  if (event.repeat === 'Her gün') return true;
  if (event.repeat === 'Her hafta') return date.getDay() === origin.getDay();
  if (event.repeat === 'Her ay') return date.getDate() === origin.getDate();
  return false;
}

export function occursOn(event: CalendarEvent, key: string) {
  return event.repeat === 'Tekrarlama yok' && event.endDate
    ? key >= event.date && key <= event.endDate
    : startsOn(event, key);
}

export function isEventCompleted(event: CalendarEvent, day: string) {
  return event.repeat === 'Tekrarlama yok' ? event.completed === true : event.completedDates?.includes(day) === true;
}

export function shiftDay(key: string, offset: number) {
  const date = fromKey(key);
  date.setDate(date.getDate() + offset);
  return dateKey(date);
}

export function weekDays(key: string) {
  const offset = (fromKey(key).getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, index) => shiftDay(key, index - offset));
}

export function eventsOn(events: readonly CalendarEvent[], day: string) {
  return events.filter(event => occursOn(event, day))
    .sort((a, b) => Number(b.allDay) - Number(a.allDay) || a.start.localeCompare(b.start));
}
