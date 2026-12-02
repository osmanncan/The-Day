import { getDocumentAsync } from 'expo-document-picker';
import { CalendarImportError } from './normalize';

export async function pickIcs() {
  const selection = await getDocumentAsync({ type: '.ics', base64: false, multiple: false });
  if (selection.canceled) return null;
  const { name, file } = selection.assets[0];
  if (!file || !/\.ics$/i.test(name) || file.size > 2_000_000) throw new CalendarImportError('Geçerli ve 2 MB’tan küçük bir ICS dosyası seç.');
  return { title: name, text: await file.text() };
}
