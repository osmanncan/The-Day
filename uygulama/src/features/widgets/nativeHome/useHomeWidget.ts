import { useEffect } from 'react';
import { AppState } from 'react-native';
import type { CalendarEvent } from '@/features/calendar/types';
import { widgets } from '@/features/widgets/data/templates';
import { homeWidgetSupported, syncHomeWidget } from './syncHomeWidget';

export function useHomeWidget(activeId: string, events: readonly CalendarEvent[], ready: boolean) {
  useEffect(() => {
    const template = widgets.find(widget => widget.id === activeId);
    if (!ready || !homeWidgetSupported || !template) return;
    let current = true;
    const sync = () => { void syncHomeWidget(template, events, () => current).catch(() => {}); };
    sync();
    const subscription = AppState.addEventListener('change', status => { if (status === 'active') sync(); });
    const timer = setInterval(sync, 30 * 60 * 1000);
    return () => { current = false; subscription.remove(); clearInterval(timer); };
  }, [activeId, events, ready]);
}
