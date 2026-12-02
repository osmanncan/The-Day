import { randomUUID } from 'expo-crypto';
import type { CalendarEvent } from '@/features/calendar/types';
import { isCalendarEvent } from '@/features/calendar/utils/validation';

type Change = { id: string; base: string | null; revision: string; event: CalendarEvent | null };
export type ChangeBatch = { revision: string; importOnly: boolean; changes: Change[] };
export type CalendarCloud = { revisions: Record<string, string>; queue: ChangeBatch[] };
const batchSize = 100;
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const isRevision = (value: unknown): value is string => typeof value === 'string' && uuid.test(value);

export function isCalendarCloud(value: unknown): value is CalendarCloud {
  if (!value || typeof value !== 'object') return false;
  const cloud = value as Partial<CalendarCloud>;
  return !!cloud.revisions && typeof cloud.revisions === 'object' && Object.values(cloud.revisions).every(isRevision)
    && Array.isArray(cloud.queue) && cloud.queue.every(batch => batch && isRevision(batch.revision)
      && typeof batch.importOnly === 'boolean' && Array.isArray(batch.changes)
      && batch.changes.length > 0 && batch.changes.length <= batchSize
      && batch.changes.every(change => change && typeof change.id === 'string'
        && change.id.length > 0 && change.id.length <= 128 && change.revision === batch.revision
        && (change.base === null || isRevision(change.base))
        && (change.event === null ? !batch.importOnly : isCalendarEvent(change.event) && change.event.id === change.id)));
}

export function importCalendar(events: CalendarEvent[]): CalendarCloud {
  const queue: ChangeBatch[] = [];
  for (let offset = 0; offset < events.length; offset += batchSize) {
    const revision = randomUUID();
    const changes = events.slice(offset, offset + batchSize).map(event => ({ id: event.id, base: null, revision, event }));
    queue.push({ revision, importOnly: true, changes });
  }
  return { revisions: {}, queue };
}

export function enqueueCalendarChanges(cloud: CalendarCloud, before: CalendarEvent[], after: CalendarEvent[], revision: string): CalendarCloud {
  const oldEvents = new Map(before.map(event => [event.id, event]));
  const newEvents = new Map(after.map(event => [event.id, event]));
  const versions = new Map(Object.entries(cloud.revisions));
  for (const batch of cloud.queue) for (const entry of batch.changes) versions.set(entry.id, entry.revision);

  const changes: Change[] = [];
  for (const id of new Set([...oldEvents.keys(), ...newEvents.keys()])) {
    if (oldEvents.get(id) === newEvents.get(id)) continue;
    changes.push({ id, base: versions.get(id) ?? null, revision, event: newEvents.get(id) ?? null });
  }
  return changes.length ? { ...cloud, queue: [...cloud.queue, { revision, importOnly: false, changes }] } : cloud;
}

export function acknowledgeChanges(cloud: CalendarCloud, batch: ChangeBatch, accepted: boolean): CalendarCloud {
  if (cloud.queue[0]?.revision !== batch.revision) return cloud;
  const revisions = new Map(Object.entries(cloud.revisions));
  if (accepted) for (const { id, revision, event } of batch.changes) {
    if (event) revisions.set(id, revision);
    else revisions.delete(id);
  }
  return { revisions: Object.fromEntries(revisions), queue: cloud.queue.slice(1) };
}
