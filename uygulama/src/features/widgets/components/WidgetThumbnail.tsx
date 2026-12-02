import { WidgetPreview } from '@/features/widgets/components/WidgetPreview';
import type { WidgetTemplate } from '@/features/widgets/types';
import type { CalendarEvent } from '@/features/calendar/types';

export function WidgetThumbnail({ template, width = 104, date, events }: {
  template: WidgetTemplate; width?: number; date?: Date; events?: readonly CalendarEvent[];
}) {
  return <WidgetPreview template={template} width={width} height={width * 1.05} date={date} events={events} />;
}
