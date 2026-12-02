import { File, Paths } from 'expo-file-system';

export function clearProcessedCache(uri: string) {
  const cacheRoot = Paths.cache.uri.replace(/\/$/, '') + '/';
  if (!uri.startsWith(cacheRoot)) return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // The OS can reclaim the remaining transient cache.
  }
}

export function releasePickerUri(uri: string) {
  const pickerCache = Paths.join(Paths.cache, 'ImagePicker');
  if (uri.startsWith(`${pickerCache}/`) && /^[a-z\d-]+\.[a-z\d]+$/i.test(uri.slice(pickerCache.length + 1))) {
    clearProcessedCache(uri);
  }
}
