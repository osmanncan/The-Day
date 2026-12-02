import { getDocumentAsync } from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { CalendarImportError } from './normalize';

export async function pickIcs() {
  const selection = await getDocumentAsync({ type: '*/*', copyToCacheDirectory: true, multiple: false });
  if (selection.canceled) return null;
  const asset = selection.assets[0];
  const file = new File(asset.uri);
  try {
    if (!/\.ics$/i.test(asset.name) || file.size > 2_000_000) throw new CalendarImportError('Geçerli ve 2 MB’tan küçük bir ICS dosyası seç.');
    return { title: asset.name, text: await file.text() };
  } finally {
    if (asset.uri.startsWith(`${Paths.cache.uri.replace(/\/$/, '')}/`) && file.exists) file.delete();
  }
}
