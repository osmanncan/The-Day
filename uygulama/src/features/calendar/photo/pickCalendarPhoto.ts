import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { launchImageLibraryAsync } from 'expo-image-picker';
import { clearProcessedCache, releasePickerUri } from '@/features/calendar/photo/processedCache';
import { type CalendarPhoto, maxPhotoLength } from '@/features/calendar/photo/CalendarPhotoContext';

const maxEdge = 1024;
const formats = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']);

export class PhotoSelectionError extends Error {}

export async function pickCalendarPhoto(canEdit: () => boolean): Promise<CalendarPhoto | null> {
  if (!canEdit()) throw new PhotoSelectionError('Fotoğraf eklemek için Premium gerekir.');
  const result = await launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: false, exif: false });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (!asset) return null;

  try {
    if (!canEdit()) throw new PhotoSelectionError('Fotoğraf eklemek için Premium gerekir.');
    if (asset.mimeType && !formats.has(asset.mimeType)) {
      throw new PhotoSelectionError('JPEG, PNG, WebP veya HEIC biçiminde bir fotoğraf seç.');
    }
    if ((asset.fileSize ?? 0) > 35_000_000 || asset.width * asset.height > 60_000_000) {
      throw new PhotoSelectionError('Bu fotoğraf çok büyük. Daha küçük bir fotoğraf seç.');
    }
    const context = ImageManipulator.manipulate(asset.uri);
    try {
      if (Math.max(asset.width, asset.height) > maxEdge) {
        context.resize(asset.width >= asset.height ? { width: maxEdge } : { height: maxEdge });
      }
      const image = await context.renderAsync();
      try {
        const { base64, height, uri, width } = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.72, base64: true });
        clearProcessedCache(uri);
        if (!base64 || base64.length > maxPhotoLength) {
          throw new PhotoSelectionError('Bu fotoğraf başlık için hazırlanamadı. Başka bir fotoğraf seç.');
        }
        return { jpeg: base64, width, height, horizontal: 'center', vertical: 'center' };
      } finally {
        image.release();
      }
    } finally {
      context.release();
    }
  } finally {
    releasePickerUri(asset.uri);
  }
}
