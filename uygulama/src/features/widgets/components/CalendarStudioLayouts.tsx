import type { ReactNode } from 'react';
import { View, type TextStyle, type ViewStyle } from 'react-native';
import { dateKey, eventsOn, fromKey, monthDays, monthLabel, weekDays } from '@/features/calendar/utils/date';
import type { CalendarEvent } from '@/features/calendar/types';
import type { WidgetStyle, WidgetTemplate } from '@/features/widgets/types';
import { type } from '@/shared/theme';

export const calendarStudioStyles = [
  'riso', 'railCalendar', 'weekdayCount', 'monthTiles', 'timeBands',
  'filmStrip', 'threeMonths', 'weekCompass', 'skyline', 'seasonAtlas',
] as const satisfies readonly WidgetStyle[];

type Ink = (value: string | number, x: number, y: number, width: number, size: number, options?: TextStyle) => ReactNode;
type Block = (x: number, y: number, width: number, height: number, color: string, radius?: number, options?: ViewStyle) => ReactNode;
const weekdays = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pa'] as const;
const centered = { textAlign: 'center' } as const;
const mono = { fontFamily: type.mono };
const serif = { fontFamily: type.editorial };
const two = (n: number) => String(n).padStart(2, '0');
const minutes = (clock: string) => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));
const monthAt = (date: Date, offset: number) => new Date(date.getFullYear(), date.getMonth() + offset, 1);

export function calendarStudioArtwork({ template, date, span, wide, ink, block, events }: {
  template: WidgetTemplate; date: Date; span: number; wide: boolean; ink: Ink; block: Block; events?: readonly CalendarEvent[];
}): { artwork: ReactNode; hint?: string } | undefined {
  const { background, foreground, accent } = template;
  const day = date.getDate();
  const year = date.getFullYear();
  const month = monthLabel(date);
  const weekday = date.toLocaleDateString('tr-TR', { weekday: 'long' });
  const mondayIndex = (date.getDay() + 6) % 7;
  const full = span - 32;

  switch (template.style) {
    case 'riso':
      return { artwork: <>
        {block(-24, 31, wide ? 238 : 148, 84, accent, 2, { transform: [{ rotate: '-15deg' }] })}
        {block(wide ? 138 : 62, 66, wide ? 129 : 112, 65, '#C598C0', 2, { transform: [{ rotate: '14deg' }] })}
        {ink(two(day), wide ? 28 : 25, 35, wide ? 185 : 145, 82, { fontFamily: type.bold, letterSpacing: -4 })}
        {block(wide ? 242 : 18, wide ? 44 : 133, wide ? 1 : span - 36, wide ? 112 : 2, foreground)}
        {ink(month, wide ? 264 : 18, wide ? 57 : 145, wide ? span - 280 : full, wide ? 24 : 19, serif)}
        {ink(weekday, wide ? 264 : 18, wide ? 108 : 172, wide ? span - 280 : full, 12)}
      </> };
    case 'railCalendar': {
      const week = weekDays(dateKey(date)).map(fromKey);
      const stride = full / 7;
      return { artwork: <>
        {ink(month, 16, 22, full, wide ? 28 : 21, serif)}
        {ink(year, 16, 56, full, 11, mono)}
        {block(16 + stride / 2, 112, stride * 6, 3, accent, 2)}
        {week.map((item, index) => {
          const x = 16 + index * stride;
          const today = index === mondayIndex;
          const dot = today ? 13 : 7;
          return <View key={dateKey(item)}>
            {ink(weekdays[index], x, 85, stride, wide ? 13 : 9, centered)}
            {block(x + (stride - dot) / 2, 113.5 - dot / 2, dot, dot, today ? foreground : accent, dot)}
            {ink(item.getDate(), x, 133, stride, wide ? 17 : 11, centered)}
          </View>;
        })}
      </> };
    }
    case 'weekdayCount': {
      const length = new Date(year, date.getMonth() + 1, 0).getDate();
      const businessDays = Array.from({ length }, (_, index) => new Date(year, date.getMonth(), index + 1))
        .filter(item => item.getDay() >= 1 && item.getDay() <= 5);
      const elapsed = businessDays.filter(item => item.getDate() <= day).length;
      const remaining = businessDays.length - elapsed;
      const column = (full - 1) / 2;
      return { hint: ', ' + elapsed + ' hafta içi günü geçti, ' + remaining + ' kaldı', artwork: <>
        {ink(month, 16, 17, full, 22, serif)}
        {block(16, 57, full, 107, accent, 2)}
        {block(16 + column, 57, 1, 107, foreground)}
        {ink(two(elapsed), 16, 68, column, wide ? 53 : 36, { ...mono, ...centered })}
        {ink(two(remaining), 17 + column, 68, column, wide ? 53 : 36, { ...mono, ...centered })}
        {ink('GEÇEN', 16, 133, column, 11, { ...mono, ...centered })}
        {ink('KALAN', 17 + column, 133, column, 11, { ...mono, ...centered })}
        {ink('HAFTA İÇİ GÜNLERİ', 16, 174, full, 10, mono)}
      </> };
    }
    case 'monthTiles': {
      const column = wide ? span - 268 : 16;
      const gridWidth = wide ? 250 : full;
      const cell = gridWidth / 7;
      const gridY = wide ? 41 : 59;
      return { artwork: <>
        {ink(month, 16, wide ? 66 : 15, wide ? span - 302 : 128, wide ? 23 : 18, serif)}
        {ink(year, wide ? 16 : span - 60, wide ? 102 : 22, 44, 11, mono)}
        {weekdays.map((label, index) => <View key={label}>
          {ink(label, column + index * cell, gridY - 16, cell, 9, centered)}
        </View>)}
        {monthDays(date).map((item, index) => {
          if (!item) return null;
          const x = column + index % 7 * cell;
          const y = gridY + Math.floor(index / 7) * 20;
          const current = item.getDate() === day;
          const fill = index % 3 === 0 ? '#E8D9EB' : index % 3 === 1 ? accent : '#E6DCEF';
          return <View key={item.getDate()}>
            {block(x + 1, y, cell - 3, 17, current ? foreground : fill, 4)}
            {ink(item.getDate(), x, y + 2, cell, 10, { ...centered, color: current ? background : foreground })}
          </View>;
        })}
      </> };
    }
    case 'timeBands': {
      const key = dateKey(date);
      const today = events && eventsOn(events, key);
      const allDay = today?.filter(event => event.allDay).length ?? 1;
      const intervals = today?.filter(event => !event.allDay).map(event => ({
        start: event.repeat === 'Tekrarlama yok' && event.date < key ? 0 : minutes(event.start),
        end: event.repeat === 'Tekrarlama yok' && event.endDate && event.endDate > key ? 1440 : minutes(event.end),
      })) ?? [{ start: 540, end: 610 }, { start: 750, end: 790 }, { start: 1030, end: 1155 }];
      const tick = full / 24;
      return { hint: ', ' + intervals.length + ' saatli, ' + allDay + ' tüm gün etkinliği', artwork: <>
        {ink(day + ' ' + month, 16, 20, wide ? 210 : 110, wide ? 25 : 17, serif)}
        {events === undefined && ink('ÖRNEK', span - 58, 25, 42, 9, { ...mono, color: accent })}
        {ink(intervals.length + ' saatli · ' + allDay + ' tüm gün', 16, 57, full, 11)}
        {Array.from({ length: 24 }, (_, hour) => {
          const occupied = intervals.some(({ start, end }) => start < (hour + 1) * 60 && hour * 60 < Math.max(start + 1, end));
          const x = 16 + hour * tick;
          return <View key={hour}>
            {block(x, 88, tick - 1.2, 47, occupied ? accent : '#444A63', 2)}
            {hour % 6 === 0 && ink(two(hour), x, 145, 23, 10, mono)}
          </View>;
        })}
        {ink('24', span - 31, 145, 15, 10, { ...mono, textAlign: 'right' })}
      </> };
    }
    case 'filmStrip': {
      const width = wide ? (full - 7) / 2 : full;
      const secondX = wide ? 23 + width : 16;
      const secondY = wide ? 31 : 112;
      const holes = Math.floor(full / 17);
      return { artwork: <>
        {block(9, 12, span - 18, 176, '#19171C', 10)}
        {Array.from({ length: holes }, (_, index) => <View key={index}>
          {block(17 + index * 17, 18, 9, 5, accent, 1)}
          {block(17 + index * 17, 177, 9, 5, accent, 1)}
        </View>)}
        {block(16, 31, width, wide ? 137 : 74, '#65534A', 4)}
        {ink(two(day), 24, wide ? 49 : 37, width - 16, wide ? 68 : 43, serif)}
        {ink(month, 24, wide ? 133 : 88, width - 16, wide ? 17 : 12)}
        {block(secondX, secondY, width, wide ? 137 : 56, '#51434B', 4)}
        {ink(weekday, secondX + 8, secondY + (wide ? 45 : 8), width - 16, wide ? 24 : 15, serif)}
        {ink(year, secondX + 8, secondY + (wide ? 85 : 30), width - 16, 11, mono)}
      </> };
    }
    case 'threeMonths': {
      const panels = [-1, 0, 1];
      const width = wide ? (full - 12) / 3 : full;
      return { artwork: <>
        {panels.map((offset, index) => {
          const item = monthAt(date, offset);
          const current = offset === 0;
          const x = 16 + (wide ? index * (width + 6) : 0);
          const y = wide ? 31 : [18, 60, 147][index];
          const color = current ? foreground : '#E1D6C7';
          const textColor = current ? background : foreground;
          return <View key={offset}>
            {block(x, y, width, wide ? 140 : current ? 81 : 36, color, 5)}
            {ink(current ? 'BU AY' : offset < 0 ? 'ÖNCEKİ' : 'SONRAKİ', x + 9, y + (wide || current ? 9 : 11),
              wide || current ? width - 18 : 51, 9, { ...mono, color: textColor })}
            {ink(monthLabel(item), x + (wide || current ? 9 : 65), y + (wide ? 41 : current ? 30 : 8),
              width - (wide || current ? 18 : 74), wide ? 19 : current ? 23 : 14, { ...serif, color: textColor })}
            {(wide || current) && ink(item.getFullYear(), x + 9, y + (wide ? 106 : 61), width - 18, 10, { ...mono, color: textColor })}
          </View>;
        })}
      </> };
    }
    case 'weekCompass': {
      const centerX = wide ? span - 113 : 100;
      const centerY = wide ? 100 : 78;
      const radius = wide ? 62 : 52;
      return { artwork: <>
        {block(centerX - radius, centerY - radius, radius * 2, radius * 2, '#364A51', radius)}
        {weekdays.map((label, index) => {
          const angle = index * Math.PI * 2 / 7 - Math.PI / 2;
          const x = centerX + Math.cos(angle) * radius;
          const y = centerY + Math.sin(angle) * radius;
          const current = index === mondayIndex;
          return <View key={label}>
            {block(x - 11, y - 11, 22, 22, current ? accent : '#364A51', 11)}
            {ink(label, x - 11, y - 6, 22, 10, { ...centered, color: current ? background : foreground })}
          </View>;
        })}
        {ink(two(day), centerX - 40, centerY - 25, 80, 40, { ...centered, ...mono })}
        {ink(month, 16, wide ? 64 : 151, wide ? 167 : full, wide ? 30 : 21, { ...serif, ...(wide ? {} : centered) })}
        {ink(weekday, 16, wide ? 110 : 178, wide ? 167 : full, 11, wide ? {} : centered)}
      </> };
    }
    case 'skyline': {
      const widths = [21, 17, 24, 31, 20, 22, 28];
      const heights = [42, 60, 51, 88, 64, 45, 74];
      const start = wide ? span - 215 : 13;
      const base = wide ? 177 : 181;
      return { artwork: <>
        {block(wide ? span - 109 : 134, wide ? 33 : 28, wide ? 57 : 34, wide ? 57 : 34, '#F1D2A3', 32)}
        {widths.map((width, index) => {
          const x = start + index * 24;
          const height = heights[index] * (wide ? 1.23 : 1);
          return <View key={index}>
            {block(x, base - height, width, height, index % 2 ? foreground : accent, 2)}
            {block(x + 5, base - height + 10, 5, 8, background, 1, { opacity: 0.65 })}
          </View>;
        })}
        {block(16, base, full, 1, foreground)}
        {ink(day + ' ' + month, 16, wide ? 53 : 20, wide ? span - 218 : 116, wide ? 29 : 19, serif)}
        {ink(weekday, 16, wide ? 97 : 47, wide ? span - 218 : 116, 12)}
      </> };
    }
    case 'seasonAtlas': {
      const seasons = [['Kış', 'ARA · OCA · ŞUB', '#D9E4E9'], ['İlkbahar', 'MAR · NİS · MAY', accent],
        ['Yaz', 'HAZ · TEM · AĞU', '#F0D79D'], ['Sonbahar', 'EYL · EKİ · KAS', '#E4B894']];
      const current = Math.floor((date.getMonth() + 1) % 12 / 3);
      const width = wide ? (full - 15) / 4 : (full - 6) / 2;
      return { hint: ', ' + seasons[current][0], artwork: <>
        {ink(day + ' ' + month, 16, 17, full, 21, serif)}
        {seasons.map(([label, months, color], index) => {
          const x = 16 + (wide ? index : index % 2) * (width + (wide ? 5 : 6));
          const y = wide ? 61 : 54 + Math.floor(index / 2) * 67;
          const active = index === current;
          return <View key={label}>
            {block(x, y, width, wide ? 113 : 61, active ? foreground : color, 7)}
            {ink(label, x + 4, y + (wide ? 27 : 10), width - 8, wide ? 14 : 11,
              { ...centered, color: active ? background : foreground })}
            {ink(months, x + 2, y + (wide ? 60 : 35), width - 4, wide ? 9 : 7,
              { ...mono, ...centered, color: active ? background : foreground })}
          </View>;
        })}
      </> };
    }
    default:
      return undefined;
  }
}
