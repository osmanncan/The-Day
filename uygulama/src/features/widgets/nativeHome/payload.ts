import type { CalendarEvent } from '@/features/calendar/types';
import { dateKey, occursOn, shiftDay } from '@/features/calendar/utils/date';
import type { WidgetTemplate } from '@/features/widgets/types';

export type HomeWidgetData = {
  date: string; kicker: string; heading: string; subtitle: string; overview: string;
  background: string; foreground: string; accent: string; url: string;
};

export const initialHomeWidget: HomeWidgetData = {
  date: '', kicker: 'TAKVİM', heading: 'The Day', subtitle: 'Takvimi aç', overview: '',
  background: '#EDEEE5', foreground: '#394332', accent: '#394332', url: 'theday-portfolio:///',
};

export function homeWidgetData(date: Date, template: WidgetTemplate, events: readonly CalendarEvent[]): HomeWidgetData {
  const key = dateKey(date);
  const visibleEvents = events.filter(event => !event.id.startsWith('welcome-'));
  const total = visibleEvents.filter(event => occursOn(event, key)).length;
  const comingDays = Array.from({ length: 7 }, (_, index) => shiftDay(key, index));
  const weekTotal = visibleEvents.filter(event => comingDays.some(day => occursOn(event, day))).length;
  return {
    date: key, kicker: date.toLocaleDateString('tr-TR', { weekday: 'long' }),
    heading: date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }),
    subtitle: total ? `${total} etkinlik` : 'Etkinlik yok',
    overview: `Önümüzdeki 7 gün · ${weekTotal} etkinlik`,
    background: template.background, foreground: template.foreground, accent: template.foreground,
    url: `theday-portfolio:///?date=${key}`,
  };
}

export function homeWidgetTimeline(template: WidgetTemplate, events: readonly CalendarEvent[]) {
  const today = new Date();
  return Array.from({ length: 30 }, (_, offset) => {
    const date = offset === 0 ? today : new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
    return { date, props: homeWidgetData(date, template, events) };
  });
}
