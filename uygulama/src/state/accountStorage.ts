import AsyncStorage from '@react-native-async-storage/async-storage';

export const calendarStorageKey = 'gunce:v1';
export const photoStorageKey = 'gunce:calendar-header-photo:v1';

const pendingWrites = new Map<string, Promise<void>>();
const deletedKeys = new Set<string>();

export function scopedStorageKey(base: string, scope: string | null) {
  return scope === 'preview' ? base : scope && `${base}:${scope}`;
}

export function writeAccountStorage(key: string, value: string | null) {
  const previous = pendingWrites.get(key) ?? Promise.resolve();
  const write = previous.catch(() => {}).then(async () => {
    if (deletedKeys.has(key)) return;
    if (value === null) await AsyncStorage.removeItem(key);
    else await AsyncStorage.setItem(key, value);
  });
  pendingWrites.set(key, write);
  const release = () => { if (pendingWrites.get(key) === write) pendingWrites.delete(key); };
  void write.then(release, release);
  return write;
}

export async function removeAccountStorage(userId: string) {
  const keys = [`${calendarStorageKey}:${userId}`, `${photoStorageKey}:${userId}`];
  keys.forEach(key => deletedKeys.add(key));
  await Promise.allSettled(keys.map(key => pendingWrites.get(key)));
  await AsyncStorage.multiRemove(keys);
}
