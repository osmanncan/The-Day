import ICAL from 'ical.js';
import type { CalendarEvent } from '@/features/calendar/types';
import { CalendarImportError, checkImportSize, importWindow, normalizeImport } from './normalize';

function eventDate(time: ICAL.Time, item: ICAL.Event, field: 'dtstart' | 'dtend') {
  if (time.isDate || time.zone !== ICAL.Timezone.localTimezone) return time.toJSDate();
  const zone = item.component.getFirstProperty(field)?.getParameter('tzid')
    ?? item.component.getFirstProperty('dtstart')?.getParameter('tzid');
  if (typeof zone !== 'string') return time.toJSDate();
  const format = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23',
  });
  const wallTime = Date.UTC(time.year, time.month - 1, time.day, time.hour, time.minute, time.second);
  let guess = wallTime;
  for (let attempt = 0; attempt < 3; attempt++) {
    const parts = Object.fromEntries(format.formatToParts(guess).map(part => [part.type, Number(part.value)]));
    const correction = wallTime - Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    if (!correction) break;
    guess += correction;
  }
  return new Date(guess);
}

export async function parseIcs(source: string) {
  if (!/^\s*BEGIN:VCALENDAR\b/i.test(source) || source.length > 2_000_000) throw new CalendarImportError('Geçerli ve 2 MB’tan küçük bir ICS dosyası seç.');
  const root = new ICAL.Component(ICAL.parse(source));
  const zones = new Map<string, ICAL.Timezone | undefined>();
  const results: CalendarEvent[] = [];
  const window = importWindow();
  try {
    for (const component of root.getAllSubcomponents('vtimezone')) {
      const zone = new ICAL.Timezone({ component });
      if (!zones.has(zone.tzid)) zones.set(zone.tzid, ICAL.TimezoneService.get(zone.tzid));
      ICAL.TimezoneService.register(zone);
    }
    const components = root.getAllSubcomponents('vevent');
    const exceptions = new Map<string, ICAL.Component[]>();
    for (const component of components) {
      if (!component.hasProperty('recurrence-id')) continue;
      const uid = String(component.getFirstPropertyValue('uid') ?? '');
      const group = exceptions.get(uid) ?? [];
      group.push(component);
      exceptions.set(uid, group);
    }
    for (const component of components) {
      if (component.hasProperty('recurrence-id') || !component.hasProperty('uid') || !component.hasProperty('dtstart')) continue;
      const item = new ICAL.Event(component, { exceptions: exceptions.get(String(component.getFirstPropertyValue('uid'))) ?? [] });
      if (String(component.getFirstPropertyValue('status')).toUpperCase() === 'CANCELLED') continue;
      const append = async (id: ICAL.Time | null, occurrence: ICAL.Event, start: ICAL.Time, end: ICAL.Time) => {
        if (String(occurrence.component.getFirstPropertyValue('status')).toUpperCase() === 'CANCELLED') return;
        const entry = await normalizeImport({
          key: JSON.stringify(['ics', item.uid, id?.toString() ?? null]), title: occurrence.summary, note: occurrence.description,
          start: eventDate(start, occurrence, 'dtstart'), end: eventDate(end, occurrence, 'dtend'), allDay: start.isDate,
          startDay: start.isDate ? start.toString() : undefined, endDay: end.isDate ? end.toString() : undefined,
        });
        if (entry) results.push(entry);
        if (results.length > 3000) throw new CalendarImportError('Bu dosyada çok fazla etkinlik var. Daha küçük bir ICS dosyası seç.');
      };
      if (!item.isRecurring()) {
        await append(null, item, item.startDate, item.endDate);
        continue;
      }
      const iterator = item.iterator();
      let id = iterator.next();
      let steps = 0;
      while (id) {
        if (++steps > 75_000) throw new CalendarImportError('Dosyadaki tekrar dizisi bu aktarım için çok uzun.');
        if (eventDate(id, item, 'dtstart') >= window.end) break;
        const detail = item.getOccurrenceDetails(id);
        const starts = eventDate(detail.startDate, detail.item, 'dtstart');
        if (starts < window.end && eventDate(detail.endDate, detail.item, 'dtend') >= window.start) {
          await append(id, detail.item, detail.startDate, detail.endDate);
        }
        id = iterator.next();
      }
    }
  } finally {
    for (const [id, previous] of zones) {
      ICAL.TimezoneService.remove(id);
      if (previous) ICAL.TimezoneService.register(previous);
    }
  }
  checkImportSize(results);
  return results;
}
