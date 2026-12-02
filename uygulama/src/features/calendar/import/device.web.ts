import type { CalendarEvent } from '@/features/calendar/types';

export type SourceCalendar = { id: string; title: string; source: string };
export const deviceCalendarAvailable = false;
export async function getDeviceCalendars(): Promise<SourceCalendar[]> { return []; }
export async function readDeviceCalendars(_ids: string[]): Promise<CalendarEvent[]> { return []; }
