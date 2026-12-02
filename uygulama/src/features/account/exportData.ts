import { File, Paths } from 'expo-file-system';
import { isAvailableAsync, shareAsync } from 'expo-sharing';

export async function exportAccountData(data: string) {
  if (!await isAvailableAsync()) throw new Error('Dosya paylaşımı bu cihazda kullanılamıyor.');

  const file = new File(Paths.cache, 'the-day-verilerim.json');
  file.create({ overwrite: true });
  try {
    file.write(data);
    await shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json', dialogTitle: 'The Day verilerini dışa aktar' });
  } finally {
    if (file.exists) file.delete();
  }
}
