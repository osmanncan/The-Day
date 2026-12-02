import type { CalendarEvent } from '@/features/calendar/types';
import type { WidgetTemplate } from '@/features/widgets/types';

export const homeWidgetSupported = false;
export const canRequestHomeWidget = false;
export async function requestHomeWidget() { return false; }
export async function syncHomeWidget(_template: WidgetTemplate, _events: readonly CalendarEvent[], _isCurrent: () => boolean) {}
