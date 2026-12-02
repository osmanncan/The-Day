import { CalendarEvent } from '@/features/calendar/types';
import { dateKey } from '@/features/calendar/utils/date';
const today = new Date();
const day = (offset: number) => dateKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset));
export const mockEvents: CalendarEvent[] = [
  { id: 'welcome-1', title: 'Güne küçük bir mola', date: day(0), start: '09:00', end: '09:30', allDay: false, reminder: '10 dakika önce', repeat: 'Tekrarlama yok', note: 'Bir kahve, birkaç sayfa ve kendine ayırdığın zaman.', color: '#8D9C7E' },
  { id: 'welcome-2', title: 'Tasarım buluşması', date: day(0), start: '14:00', end: '15:00', allDay: false, reminder: '30 dakika önce', repeat: 'Tekrarlama yok', note: 'Yeni fikirler ve haftanın planı.', color: '#B3A1C9' },
  { id: 'welcome-3', title: 'Akşam yürüyüşü', date: day(0), start: '18:30', end: '19:15', allDay: false, reminder: 'Hatırlatma yok', repeat: 'Tekrarlama yok', note: 'Sahil rotası.', color: '#D5AB83' },
  { id: 'welcome-4', title: 'Yeni fikirler için zaman', date: day(2), start: '10:00', end: '11:00', allDay: false, reminder: '10 dakika önce', repeat: 'Tekrarlama yok', note: '', color: '#8D9C7E' },
  { id: 'welcome-5', title: 'Kendine bir gün ayır', date: day(5), start: '09:00', end: '10:00', allDay: true, reminder: 'Hatırlatma yok', repeat: 'Tekrarlama yok', note: '', color: '#B3A1C9' },
];

// Temporary December 2026 events for the store screenshots.
const decemberExamples = [
  [2, 'Haftanın planı', '09:30', '10:15', '#8D9C7E'],
  [2, 'Hafta içi sineması', '19:30', '21:15', '#90A6B6'],
  [3, 'Kütüphanede çalışma', '10:30', '12:00', '#B3A1C9'],
  [3, 'Kahve buluşması', '16:00', '17:00', '#D5AB83'],
  [5, 'Sergi gezisi', '13:00', '14:30', '#B3A1C9'],
  [8, 'Haftalık planlama', '09:30', '10:15', '#8D9C7E'],
  [10, 'Pilates', '18:00', '19:00', '#90A6B6'],
  [12, 'Arkadaşlarla akşam yemeği', '19:00', '21:00', '#D5AB83'],
  [15, 'Proje değerlendirmesi', '11:00', '12:00', '#8D9C7E'],
  [17, 'Kitap kulübü', '18:30', '20:00', '#B3A1C9'],
  [20, 'Pazar yürüyüşü', '10:00', '11:30', '#90A6B6'],
  [23, 'Yıl sonu planlaması', '14:00', '15:00', '#8D9C7E'],
  [27, 'Aile kahvaltısı', '10:30', '12:00', '#D5AB83'],
  [30, 'Yeni yıl hazırlıkları', '16:00', '17:30', '#B3A1C9'],
] as const;

export const decemberPhotoEvents = decemberExamples.map(([date, title, start, end, color], index): CalendarEvent => ({
  id: `welcome-december-${index + 1}`,
  title, date: dateKey(new Date(2026, 11, date)), start, end, color,
  allDay: false, reminder: 'Hatırlatma yok', repeat: 'Tekrarlama yok', note: '',
}));
