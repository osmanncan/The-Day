import { requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';
import type { CalendarEvent } from '@/features/calendar/types';
import type { WidgetTemplate } from '@/features/widgets/types';
import { homeWidgetTimeline } from './payload';

const androidWidget = Platform.OS === 'android'
  ? requireOptionalNativeModule<{ setDays(json: string): void; requestPin(): Promise<boolean> }>('DayWidget') : null;
export const homeWidgetSupported = Platform.OS === 'android' ? !!androidWidget : !!requireOptionalNativeModule('ExpoWidgets');
export const canRequestHomeWidget = !!androidWidget;
export async function requestHomeWidget() { return await androidWidget?.requestPin() ?? false; }

export async function syncHomeWidget(template: WidgetTemplate, events: readonly CalendarEvent[], isCurrent: () => boolean) {
  if (!homeWidgetSupported) return;
  if (androidWidget) {
    if (isCurrent()) androidWidget.setDays(JSON.stringify(homeWidgetTimeline(template, events).map(entry => entry.props)));
    return;
  }
  const { default: widget } = await import('./TodayWidget.ios');
  if (!isCurrent()) return;
  widget.updateTimeline(homeWidgetTimeline(template, events));
}
