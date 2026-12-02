import type { ReactNode } from 'react';
import type { TextStyle, ViewStyle } from 'react-native';
import type { CalendarEvent } from '@/features/calendar/types';

export type GalleryCanvas = {
  date: Date; day: number; month: string; weekday: string; year: number;
  span: number; wide: boolean; background: string; foreground: string; accent: string;
  events?: readonly CalendarEvent[];
  ink: (value: string | number, x: number, y: number, width: number, size: number, options?: TextStyle) => ReactNode;
  block: (x: number, y: number, width: number, height: number, color: string, radius?: number, options?: ViewStyle) => ReactNode;
};
export type GalleryLayout = (canvas: GalleryCanvas) => ReactNode;
export const centered = { textAlign: 'center' } as const;
export const two = (value: number) => String(value).padStart(2, '0');
export const shifted = (date: Date, offset: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset);
