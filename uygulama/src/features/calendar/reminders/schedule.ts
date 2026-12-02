import type { CalendarEvent } from '@/features/calendar/types';
import { dateKey, fromKey, isEventCompleted, startsOn } from '@/features/calendar/utils/date';

const leadTimes: Readonly<Record<string, number>> = {
  'Etkinlik saatinde': 0, '10 dakika önce': 10, '30 dakika önce': 30, '1 gün önce': 1440,
};

export function reminderDates(events: readonly CalendarEvent[], now: Date) {
  const result: { key: string; title: string; date: Date; day: string }[] = [];
  const today = dateKey(now);
  for (const event of events) {
    const lead = Object.hasOwn(leadTimes, event.reminder) ? leadTimes[event.reminder] : undefined;
    if (lead === undefined || event.id.startsWith('welcome-')) continue;
    const start = fromKey(event.date > today ? event.date : today);
    for (let offset = 0; offset <= (event.repeat === 'Tekrarlama yok' ? 0 : 120); offset++) {
      const candidate = new Date(start);
      candidate.setDate(start.getDate() + offset);
      const day = dateKey(candidate);
      if (!startsOn(event, day) || isEventCompleted(event, day)) continue;
      const [hours, minutes] = (event.allDay ? '09:00' : event.start).split(':').map(Number);
      if (!Number.isInteger(hours) || hours < 0 || hours > 23 || !Number.isInteger(minutes) || minutes < 0 || minutes > 59) continue;
      candidate.setHours(hours, minutes, 0, 0);
      if (lead === 1440) candidate.setDate(candidate.getDate() - 1);
      else candidate.setMinutes(candidate.getMinutes() - lead);
      if (candidate.getTime() > now.getTime()) result.push({
        key: `${event.id}:${day}:${candidate.getTime()}`, title: event.title, date: candidate, day,
      });
    }
  }
  return result.sort((a, b) => a.date.getTime() - b.date.getTime()).slice(0, 48);
}
