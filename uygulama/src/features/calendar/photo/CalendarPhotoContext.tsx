import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, type ReactNode, useContext, useEffect, useRef, useState } from 'react';
import type { Crop } from './crop';
import { usePremium } from '@/features/premium/PremiumContext';
import { photoStorageKey, scopedStorageKey, writeAccountStorage } from '@/state/accountStorage';

export type PhotoPosition = 'start' | 'center' | 'end';
export type CalendarPhoto = {
  jpeg: string;
  width: number;
  height: number;
  horizontal: PhotoPosition;
  vertical: PhotoPosition;
  crop?: Crop;
};
const offsets: Record<PhotoPosition, number> = { start: 0, center: 0.5, end: 1 };
export function getCrop(photo: CalendarPhoto): Crop {
  return photo.crop ?? { x: offsets[photo.horizontal], y: offsets[photo.vertical], zoom: 1 };
}

export const maxPhotoLength = 750_000;
const positions = ['start', 'center', 'end'];
const jpegPattern = /^\/9j\/[A-Za-z0-9+/]*={0,2}$/;

function isPhoto(value: unknown): value is CalendarPhoto {
  if (!value || typeof value !== 'object') return false;
  const photo = value as Partial<CalendarPhoto>;
  const validDimension = (size: unknown) => typeof size === 'number' && Number.isInteger(size) && size > 0 && size <= 1024;
  return typeof photo.jpeg === 'string' && photo.jpeg.length <= maxPhotoLength && jpegPattern.test(photo.jpeg)
    && validDimension(photo.width) && validDimension(photo.height)
    && typeof photo.horizontal === 'string' && positions.includes(photo.horizontal)
    && typeof photo.vertical === 'string' && positions.includes(photo.vertical)
    && (photo.crop === undefined || !!photo.crop
      && [photo.crop.x, photo.crop.y].every(n => Number.isFinite(n) && n >= 0 && n <= 1)
      && Number.isFinite(photo.crop.zoom) && photo.crop.zoom >= 1 && photo.crop.zoom <= 2.5);
}

type PhotoContext = {
  photo: CalendarPhoto | null;
  ready: boolean;
  save: (photo: CalendarPhoto | null) => Promise<void>;
};

const Context = createContext<PhotoContext | null>(null);

export function CalendarPhotoProvider({ children, scope }: { children: ReactNode; scope: string | null }) {
  const { hasAccess } = usePremium();
  const storageKey = scopedStorageKey(photoStorageKey, scope);
  const [photo, setPhoto] = useState<CalendarPhoto | null>(null);
  const [ready, setReady] = useState(false);
  const pending = useRef(false);

  useEffect(() => {
    if (!storageKey) return;
    let mounted = true;
    AsyncStorage.getItem(storageKey).then(raw => {
      if (!mounted || !raw || raw.length > maxPhotoLength + 300) return;
      const parsed: unknown = JSON.parse(raw);
      if (isPhoto(parsed)) setPhoto(parsed);
    }).catch(() => {
      // The normal header remains available when its optional photo cannot be read.
    }).finally(() => {
      if (mounted) setReady(true);
    });
    return () => { mounted = false; };
  }, [storageKey]);

  const save = async (next: CalendarPhoto | null) => {
    if (!storageKey || !ready || pending.current || (next && (!hasAccess() || !isPhoto(next)))) throw new Error('Fotoğraf kaydedilemedi.');
    pending.current = true;
    try {
      await writeAccountStorage(storageKey, next ? JSON.stringify(next) : null);
      setPhoto(next);
    } finally {
      pending.current = false;
    }
  };

  return <Context.Provider value={{ photo, ready, save }}>{children}</Context.Provider>;
}

export function useCalendarPhoto() {
  const value = useContext(Context);
  if (!value) throw new Error('CalendarPhotoProvider gerekli');
  return value;
}
