export type Repeat = 'Tekrarlama yok' | 'Her gün' | 'Her hafta' | 'Her ay';
export const eventCategories = ['Kişisel', 'İş', 'Okul', 'Sağlık', 'Aile', 'Spor', 'Diğer'] as const;
export type EventCategory = (typeof eventCategories)[number];

export function getEventCategory(category: unknown): EventCategory {
  return eventCategories.find(option => option === category) ?? 'Kişisel';
}

export interface CalendarEvent {
  id: string;
  title: string;
  category?: EventCategory;
  date: string;
  endDate?: string;
  start: string;
  end: string;
  allDay: boolean;
  reminder: string;
  repeat: Repeat;
  repeatUntil?: string;
  skippedDates?: string[];
  completed?: boolean;
  completedDates?: string[];
  note: string;
  color: string;
}
