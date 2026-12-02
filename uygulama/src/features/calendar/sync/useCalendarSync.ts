import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { supabase } from '@/services/supabase/client';
import type { CalendarEvent } from '@/features/calendar/types';
import { isCalendarEvent } from '@/features/calendar/utils/validation';
import type { ChangeBatch } from './changes';

type CalendarSnapshot = { events: CalendarEvent[]; revisions: Record<string, string> };
const pageSize = 250;

async function readEvents(owner: string, signal: AbortSignal): Promise<CalendarSnapshot> {
  if (!supabase) throw new Error('Takvim bağlantısı yapılandırılmamış.');
  const events: CalendarEvent[] = [];
  const revisions = new Map<string, string>();
  let after: string | null = null;
  for (;;) {
    const { data, error } = await supabase.rpc('read_calendar_events', { target_owner: owner, after_id: after }).abortSignal(signal);
    if (error || !Array.isArray(data)) throw error ?? new Error('Etkinlikler alınamadı.');
    for (const row of data) {
      if (!isCalendarEvent(row?.payload) || row.id !== row.payload.id || typeof row.revision !== 'string') continue;
      events.push(row.payload);
      revisions.set(row.id, row.revision);
    }
    if (data.length < pageSize) return { events, revisions: Object.fromEntries(revisions) };
    after = data[data.length - 1].id;
  }
}

export function useCalendarSync(owner: string | null, ready: boolean, batch: ChangeBatch | undefined,
  flushLocal: () => Promise<void>, onApplied: (batch: ChangeBatch, accepted: boolean) => void,
  onDownloaded: (snapshot: CalendarSnapshot) => void) {
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    const client = supabase;
    if (!owner || !ready || !client) return;
    const controller = new AbortController();
    let retry: ReturnType<typeof setTimeout> | undefined;
    const sync = async () => {
      try {
        if (batch) {
          await flushLocal();
          if (controller.signal.aborted) return;
          const { data, error } = await client.rpc('sync_calendar_changes', {
            target_owner: owner, changes: batch.changes, import_only: batch.importOnly,
          }).abortSignal(controller.signal);
          if (error || typeof data !== 'boolean') throw error ?? new Error('Değişiklikler kaydedilemedi.');
          if (controller.signal.aborted) return;
          onApplied(batch, data);
          if (!data) setConflict(true);
        } else {
          const snapshot = await readEvents(owner, controller.signal);
          if (controller.signal.aborted) return;
          onDownloaded(snapshot);
          setDownloaded(true);
        }
        setFailed(false);
      } catch {
        if (controller.signal.aborted) return;
        setFailed(true);
        retry = setTimeout(() => setAttempt(value => value + 1), 20_000);
      }
    };
    void sync();
    return () => { controller.abort(); clearTimeout(retry); };
  }, [owner, ready, batch, attempt, flushLocal, onApplied, onDownloaded]);

  useEffect(() => {
    if (!owner || !ready) return;
    const refresh = () => setAttempt(value => value + 1);
    const listener = AppState.addEventListener('change', state => { if (state === 'active') refresh(); });
    const timer = setInterval(refresh, 60_000);
    return () => { listener.remove(); clearInterval(timer); };
  }, [owner, ready]);

  return { syncPending: !!owner && (!downloaded || !!batch), syncFailed: failed, syncConflict: conflict };
}
