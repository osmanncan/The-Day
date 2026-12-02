import { View } from 'react-native';
import { WidgetPreview } from '@/features/widgets/components/WidgetPreview';
import type { CalendarEvent } from '@/features/calendar/types';
import type { WidgetSize, WidgetTemplate } from '@/features/widgets/types';

const aspectRatio: Record<WidgetSize, number> = { Küçük: 1, Orta: 2.08, Büyük: 1.04 };

export function SizedWidgetPreview({ template, size, width, date, events }: {
  template: WidgetTemplate; size: WidgetSize; width: number; date: Date; events?: readonly CalendarEvent[];
}) {
  return <View testID="sized-widget-preview">
    <WidgetPreview template={template} width={width} height={width / aspectRatio[size]} date={date} events={events} />
  </View>;
}
