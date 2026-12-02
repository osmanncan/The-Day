import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { randomUUID } from 'expo-crypto';
import { mockEvents } from '@/features/calendar/data/events';
import { widgets } from '@/features/widgets/data/templates';
import { resolveWidgetSize, type WidgetSize } from '@/features/widgets/types';
import { CalendarEvent } from '@/features/calendar/types';
import { colors, designColors, whiteColors, type AppColors } from '@/shared/theme';
import { usePremium } from '@/features/premium/PremiumContext';
import { useDeviceReminders } from '@/features/calendar/reminders/useDeviceReminders';
import { isReminderSound, type ReminderSound } from '@/features/calendar/reminders/sounds';
import { useHomeWidget } from '@/features/widgets/nativeHome/useHomeWidget';
import { isCalendarEvent, isEventDate } from '@/features/calendar/utils/validation';
import { isEventCompleted, occursOn, startsOn } from '@/features/calendar/utils/date';
import { calendarStorageKey, scopedStorageKey, writeAccountStorage } from '@/state/accountStorage';
import { acknowledgeChanges, enqueueCalendarChanges, importCalendar, isCalendarCloud, type CalendarCloud, type ChangeBatch } from '@/features/calendar/sync/changes';
import { useCalendarSync } from '@/features/calendar/sync/useCalendarSync';
import { newImportEvents } from '@/features/calendar/import/normalize';

type Preferences = {
  notifications: boolean; appearance: 'Tasarım' | 'Krem' | 'Beyaz';
  notificationPermissionHandled?: boolean;
  reminderSound?: ReminderSound;
  fixedDesign?: string;
};
type State = { events: CalendarEvent[]; saved: string[]; active: string; widgetSizes?: Partial<Record<string, WidgetSize>>; preferences: Preferences; cloud?: CalendarCloud };
type ContextValue = Omit<State, 'cloud'> & {
  introSeen: boolean;
  ready: boolean; storageError: boolean; reminderError: boolean;
  syncPending: boolean; syncFailed: boolean; syncConflict: boolean;
  refreshReminders: () => void;
  designPalette: AppColors;
  saveEvent: (event: CalendarEvent) => void; removeEvent: (id: string) => void;
  importEvents: (events: CalendarEvent[]) => void;
  updateOccurrence: (id: string, date: string, replacement?: CalendarEvent) => void;
  toggleEventCompletion: (id: string, date: string) => void;
  toggleSavedWidget: (id: string) => void;
  activateWidget: (id: string, size?: WidgetSize) => boolean;
  setPreferences: (value: Partial<Preferences>) => void;
  setFollowsDesign: (enabled: boolean) => void;
  completeIntro: () => void;
};
const initial: State = { events: [], saved: ['sade', 'lila'], active: 'sade', preferences: { notifications: false, appearance: 'Tasarım' } };
const palettes = new Map(widgets.map(widget => [widget.id, designColors(widget)]));
function canUseDesign(id: string, premium: boolean) {
  const design = widgets.find(widget => widget.id === id);
  return !!design && (!design.premium || premium);
}
const Context = createContext<ContextValue | null>(null);
const PaletteContext = createContext(colors);
const INTRO_KEY = 'gunce:intro:v1';
function validState(value: unknown): value is State {
  if (!value || typeof value !== 'object') return false;
  const s = value as State;
  return Array.isArray(s.events) && s.events.every(isCalendarEvent)
    && (s.cloud === undefined || isCalendarCloud(s.cloud))
    && Array.isArray(s.saved) && s.saved.every(id => widgets.some(w => w.id === id)) && widgets.some(w => w.id === s.active) && typeof s.preferences?.notifications === 'boolean' && ['Tasarım', 'Krem', 'Beyaz'].includes(s.preferences?.appearance) && (s.preferences.fixedDesign === undefined || typeof s.preferences.fixedDesign === 'string')
    && (s.preferences.notificationPermissionHandled === undefined || typeof s.preferences.notificationPermissionHandled === 'boolean')
    && (s.preferences.reminderSound === undefined || isReminderSound(s.preferences.reminderSound));
}
export function AppProvider({ children, scope }: { children: React.ReactNode; scope: string | null }) {
  const { canUsePremium, hasAccess } = usePremium();
  const storageKey = scopedStorageKey(calendarStorageKey, scope);
  const owner = scope === 'preview' ? null : scope;
  const [state, setState] = useState<State>(() => scope === 'preview' ? { ...initial, events: mockEvents } : initial);
  const [introSeen, setIntroSeen] = useState(false);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const lastWrite = useRef<Promise<void>>(Promise.resolve());
  const latest = useRef<State | null>(null);
  const { error: reminderError, refresh: refreshReminders } = useDeviceReminders(
    state.events, state.preferences.notifications, state.preferences.reminderSound ?? 'default', ready, scope === null,
  );
  useEffect(() => {
    let active = true;
    const load = async () => {
      const [intro, raw] = await Promise.all([
        AsyncStorage.getItem(INTRO_KEY),
        storageKey ? AsyncStorage.getItem(storageKey) : null,
      ]);
      if (!active) return;
      if (raw) {
        const value: unknown = JSON.parse(raw);
        if (validState(value)) {
          const { appearance, fixedDesign, notifications, notificationPermissionHandled, reminderSound } = value.preferences;
          const preferences = { appearance, fixedDesign, notifications, notificationPermissionHandled, reminderSound };
          setState({ ...value, preferences, cloud: owner && !value.cloud ? importCalendar(value.events) : value.cloud });
        }
        else setStorageError(true);
      } else if (owner) setState({ ...initial, cloud: importCalendar([]) });
      if (intro === 'seen') {
        setIntroSeen(true);
      } else {
        const legacy = storageKey === calendarStorageKey ? raw : await AsyncStorage.getItem(calendarStorageKey);
        if (active && legacy) setIntroSeen(JSON.parse(legacy)?.introSeen === true);
      }
    };
    void load().catch(() => { if (active) setStorageError(true); }).finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, [storageKey, owner]);
  const persist = useCallback((snapshot: State) => {
    if (!storageKey) return Promise.resolve();
    const write = writeAccountStorage(storageKey, JSON.stringify(snapshot));
    lastWrite.current = write;
    return write;
  }, [storageKey]);
  useEffect(() => {
    if (!ready || !storageKey || (owner && !state.cloud)) return;
    latest.current = state;
    void persist(state).then(() => setStorageError(false)).catch(() => setStorageError(true));
  }, [state, ready, storageKey, owner, persist]);
  const flushLocal = useCallback(async () => {
    try { await lastWrite.current; }
    catch (error) {
      if (!latest.current) throw error;
      await persist(latest.current);
      setStorageError(false);
    }
  }, [persist]);
  const onApplied = useCallback((batch: ChangeBatch, accepted: boolean) => {
    setState(current => current.cloud ? { ...current, cloud: acknowledgeChanges(current.cloud, batch, accepted) } : current);
  }, []);
  const onDownloaded = useCallback(({ events, revisions }: { events: CalendarEvent[]; revisions: Record<string, string> }) => {
    setState(current => {
      if (!current.cloud || current.cloud.queue.length > 0) return current;
      const previous = current.cloud.revisions;
      const unchanged = current.events.length === events.length && current.events.every(event => {
        const revision = Object.getOwnPropertyDescriptor(revisions, event.id)?.value;
        return typeof revision === 'string' && revision === Object.getOwnPropertyDescriptor(previous, event.id)?.value;
      });
      return unchanged ? current : { ...current, events, cloud: { revisions, queue: [] } };
    });
  }, []);
  const sync = useCalendarSync(owner, ready && !!state.cloud, state.cloud?.queue[0], flushLocal, onApplied, onDownloaded);
  const changeEvents = (update: (events: CalendarEvent[]) => CalendarEvent[]) => {
    const revision = owner ? randomUUID() : '';
    setState(current => {
      const events = update(current.events);
      if (events === current.events) return current;
      return { ...current, events, cloud: current.cloud && enqueueCalendarChanges(current.cloud, current.events, events, revision) };
    });
  };
  const { appearance, fixedDesign } = state.preferences;
  const active = canUseDesign(state.active, canUsePremium) ? state.active : 'sade';
  useHomeWidget(active, state.events, ready);
  const designPalette = (fixedDesign && canUseDesign(fixedDesign, canUsePremium) ? palettes.get(fixedDesign) : undefined)
    ?? palettes.get(active) ?? colors;
  const palette = appearance === 'Tasarım' ? designPalette : appearance === 'Beyaz' ? whiteColors : colors;
  return <Context.Provider value={{ ...state, ...sync, active, ready, introSeen, storageError, reminderError, refreshReminders, designPalette,
    completeIntro: () => {
      setIntroSeen(true);
      void AsyncStorage.setItem(INTRO_KEY, 'seen').catch(() => setStorageError(true));
    },
    saveEvent: event => changeEvents(events => [...events.filter(e => e.id !== event.id), event]),
    importEvents: candidates => {
      const unique = newImportEvents([], candidates);
      const queue = importCalendar(unique).queue;
      setState(current => {
        const added = newImportEvents(current.events, unique);
        if (!added.length) return current;
        const ids = new Set(added.map(event => event.id));
        const changes = queue.map(batch => ({ ...batch, changes: batch.changes.filter(change => ids.has(change.id)) }))
          .filter(batch => batch.changes.length > 0);
        return { ...current, events: [...current.events, ...added], cloud: current.cloud && {
          ...current.cloud, queue: [...current.cloud.queue, ...changes],
        } };
      });
    },
    removeEvent: id => changeEvents(events => events.filter(e => e.id !== id)),
    updateOccurrence: (id, date, replacement) => changeEvents(previous => {
      const original = previous.find(event => event.id === id);
      if (!original || original.repeat === 'Tekrarlama yok' || !isEventDate(date) || !startsOn(original, date)) return previous;
      const events = previous.map(event => event.id === id ? {
        ...event,
        skippedDates: [...(event.skippedDates ?? []), date],
        completedDates: event.completedDates?.filter(day => day !== date),
      } : event);
      if (replacement) events.push({ ...replacement, completed: isEventCompleted(original, date) });
      return events;
    }),
    toggleEventCompletion: (id, date) => changeEvents(events => events.map(event => {
        if (event.id !== id || !isEventDate(date) || !occursOn(event, date)) return event;
        const completed = isEventCompleted(event, date);
        if (event.repeat === 'Tekrarlama yok') return { ...event, completed: !completed };
        const dates = event.completedDates ?? [];
        return { ...event, completedDates: completed ? dates.filter(day => day !== date) : [...dates, date] };
    })),
    toggleSavedWidget: id => {
      if (!widgets.some(widget => widget.id === id)) return;
      setState(s => ({ ...s, saved: s.saved.includes(id) ? s.saved.filter(savedId => savedId !== id) : [...s.saved, id] }));
    },
    activateWidget: (id, size) => {
      const template = widgets.find(widget => widget.id === id);
      if (!template || (template.premium && !hasAccess())) return false;
      setState(s => ({
        ...s,
        active: id,
        saved: s.active === id || s.saved.includes(id) ? s.saved : [...s.saved, id],
        widgetSizes: { ...s.widgetSizes, [id]: resolveWidgetSize(template, size ?? s.widgetSizes?.[id]) },
      }));
      return true;
    },
    setFollowsDesign: enabled => setState(s => {
      if (s.preferences.appearance !== 'Tasarım') return s;
      const fixedDesign = enabled ? undefined : active;
      return { ...s, preferences: { ...s.preferences, fixedDesign } };
    }),
    setPreferences: preferences => setState(s => ({ ...s, preferences: { ...s.preferences, ...preferences } })),
  }}><PaletteContext.Provider value={palette}>{children}</PaletteContext.Provider></Context.Provider>;
}
export function useApp() { const value = useContext(Context); if (!value) throw new Error('AppProvider gerekli'); return value; }
export function useAppColors() {
  return useContext(PaletteContext);
}
