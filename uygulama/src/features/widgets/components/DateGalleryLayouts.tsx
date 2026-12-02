import { View } from 'react-native';
import { dateKey, fromKey, monthDays, monthLabel, weekDays } from '@/features/calendar/utils/date';
import { type } from '@/shared/theme';
import type { GalleryLayout } from './galleryCanvas';
import { centered, shifted, two } from './galleryCanvas';

const serif = { fontFamily: type.editorial };
const mono = { fontFamily: type.mono };
const short = (date: Date) => monthLabel(date).slice(0, 3).toLocaleUpperCase('tr-TR');
const dayAndMonth = (date: Date) => date.getDate() + ' ' + monthLabel(date);
const weekDay = (date: Date) => date.toLocaleDateString('tr-TR', { weekday: 'long' });
const monthEnd = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0);

export const dateLayouts = {
  weekendPair: ({ ink, block, date, span, wide, accent, foreground, background }) => {
    const monday = (date.getDay() + 6) % 7;
    const weekend = [shifted(date, 5 - monday), shifted(date, 6 - monday)];
    const half = (span - 40) / 2;
    return <>
      {ink('BU HAFTA SONU', 16, 18, span - 32, 11, mono)}
      {weekend.map((item, i) => {
        const x = 16 + i * (half + 8);
        return <View key={i}>
          {block(x, 50, half, 128, i ? foreground : accent, 12)}
          {ink(i ? 'PAZAR' : 'CUMARTESİ', x + 5, 64, half - 10, wide ? 13 : 9, { ...mono, ...centered, color: i ? background : foreground })}
          {ink(two(item.getDate()), x + 5, 82, half - 10, wide ? 47 : 35, { ...serif, ...centered, color: i ? background : foreground })}
          {ink(monthLabel(item), x + 5, 146, half - 10, wide ? 14 : 11, { ...centered, color: i ? background : foreground })}
        </View>;
      })}
    </>;
  },
  nextMonday: ({ ink, block, date, span, wide, foreground, accent }) => {
    const remaining = 7 - (date.getDay() + 6) % 7;
    const next = shifted(date, remaining);
    return <>
      {block(16, 62, span - 32, 3, accent)}
      {block(span - 28, 56, 12, 12, foreground, 2, { transform: [{ rotate: '45deg' }] })}
      {ink('SONRAKİ PAZARTESİ', 16, 29, span - 32, 11, mono)}
      {ink(dayAndMonth(next), 16, 84, span - 32, wide ? 45 : 23, serif)}
      {ink(remaining + ' gün sonra', 17, wide ? 150 : 136, span - 34, 13)}
      {Array.from({ length: remaining }, (_, i) => <View key={i}>{block(17 + i * 12, 173, 7, 7, accent, 4)}</View>)}
    </>;
  },
  monthWeeks: ({ ink, block, date, day, month, span, wide, foreground, background, accent }) => {
    const slots = monthDays(date);
    const rows = Array.from({ length: slots.length / 7 }, (_, index) => slots.slice(index * 7, (index + 1) * 7).filter(item => item !== null));
    const x = wide ? 148 : 16;
    const width = span - x - 16;
    return <>
      {ink(month, 16, wide ? 62 : 14, wide ? 124 : span - 32, wide ? 26 : 19, serif)}
      {wide && ink(rows.length + ' hafta', 17, 113, 111, 11, mono)}
      {rows.map((row, i) => {
        const selected = row.some(item => item.getDate() === day);
        const y = (wide ? 28 : 48) + i * 23;
        return <View key={i}>
          {block(x, y, width, 19, selected ? foreground : accent, 4)}
          {ink((i + 1) + '. hafta', x + 7, y + 3, width / 2 - 8, 10, { ...mono, color: selected ? background : foreground })}
          {ink(row[0].getDate() + '–' + row[row.length - 1].getDate(), x + width / 2, y + 3, width / 2 - 8, 10,
            { ...mono, textAlign: 'right', color: selected ? background : foreground })}
        </View>;
      })}
    </>;
  },
  weekdayOrdinal: ({ ink, block, day, weekday, month, span, wide, accent }) => {
    const ordinal = Math.ceil(day / 7);
    return <>
      {ink(ordinal + '.', 17, 14, wide ? 188 : 122, wide ? 104 : 75, serif)}
      {block(wide ? 184 : 17, wide ? 38 : 103, wide ? 2 : span - 34, wide ? 117 : 2, accent)}
      {ink(weekday, wide ? 206 : 17, wide ? 53 : 119, wide ? span - 220 : span - 34, wide ? 33 : 23, serif)}
      {ink(month, wide ? 207 : 17, wide ? 117 : 158, wide ? span - 221 : span - 34, 14, mono)}
    </>;
  },
  fridayMark: ({ ink, block, date, span, wide, accent, foreground, background }) => {
    const last = monthEnd(date);
    const friday = shifted(last, -((last.getDay() + 2) % 7));
    return <>
      {block(16, 33, span - 32, 136, accent, 6)}
      {[0, 1, 2, 3, 4].map(i => <View key={i}>{block(span - 51, 37 + i * 27, 3, 13, foreground, 1)}</View>)}
      {block(span - 61, 24, 20, 20, background, 12)}
      {block(span - 61, 159, 20, 20, background, 12)}
      {ink('SON CUMA', 25, 47, span - 90, 10, mono)}
      {ink(two(friday.getDate()), 24, 67, wide ? 156 : span - 92, wide ? 69 : 49, serif)}
      {ink(monthLabel(friday), wide ? 172 : 25, wide ? 91 : 133, wide ? span - 245 : span - 88, wide ? 27 : 13, serif)}
    </>;
  },
  monthStart: ({ ink, block, date, span, wide, accent, foreground, background }) => {
    const next = new Date(date.getFullYear(), date.getMonth() + 1, 1);
    return <>
      {block(12, 13, wide ? 125 : span - 24, wide ? 174 : 76, foreground, 9)}
      {ink('01', 12, wide ? 50 : 23, wide ? 125 : span - 24, wide ? 69 : 48, { ...mono, ...centered, color: background })}
      {ink('YENİ AY', wide ? 153 : 17, wide ? 33 : 105, wide ? span - 169 : span - 34, 10, mono)}
      {ink(monthLabel(next), wide ? 153 : 16, wide ? 63 : 126, wide ? span - 169 : span - 32, wide ? 42 : 24, serif)}
      {block(wide ? 154 : 17, wide ? 125 : 161, wide ? span - 173 : span - 34, 1, accent)}
      {ink(weekDay(next), wide ? 154 : 17, wide ? 143 : 171, wide ? span - 172 : span - 34, 11)}
    </>;
  },
  halfYear: ({ ink, block, date, year, span, wide, accent, foreground, background }) => {
    const x = wide ? 122 : 16;
    const width = span - x - 16;
    const column = width / 6;
    return <>
      {ink(year, 16, wide ? 67 : 13, wide ? 96 : span - 32, wide ? 35 : 25, serif)}
      {[0, 1].map(half => {
        const y = (wide ? 27 : 46) + half * 69;
        return <View key={half}>
          {ink(half === 0 ? 'İLK YARI' : 'İKİNCİ YARI', x, y, width, 9, mono)}
          {Array.from({ length: 6 }, (_, index) => {
            const month = half * 6 + index;
            const current = month === date.getMonth();
            return <View key={month}>
              {block(x + index * column, y + 20, column - 2, 36, current ? foreground : accent, 2)}
              {ink(short(new Date(year, month, 1)), x + index * column, y + 30, column - 2, wide ? 11 : 8,
                { ...mono, ...centered, color: current ? background : foreground })}
            </View>;
          })}
        </View>;
      })}
    </>;
  },
  yearPair: ({ ink, block, year, month, span, wide, foreground, accent }) => {
    const half = (span - 34) / 2;
    return <>
      {block(17, 32, span - 34, 98, accent, 64)}
      {block(17, 83, span - 34, 47, accent)}
      {block(span / 2 - 1, 64, 2, 64, foreground)}
      {ink(year, 17, 68, half, wide ? 38 : 22, { ...serif, ...centered })}
      {ink(year + 1, 17 + half, 68, half, wide ? 38 : 22, { ...serif, ...centered })}
      {ink('BU YIL', 17, 147, half, 9, { ...mono, ...centered })}
      {ink('GELECEK YIL', 17 + half, 147, half, 9, { ...mono, ...centered })}
      {ink(month, 17, 174, span - 34, 10, { ...centered })}
    </>;
  },
  sevenBack: ({ ink, block, date, span, wide, accent, foreground }) => {
    const previous = shifted(date, -7);
    return <>
      {[previous, date].map((item, i) => <View key={i}>
        {block(15, 19 + i * 80, span - 30, 71, i ? accent : '#EEE6D0', 3)}
        {ink(i ? 'BUGÜN' : '7 GÜN ÖNCE', 24, 32 + i * 80, wide ? 125 : 62, 9, mono)}
        {ink(dayAndMonth(item), wide ? 169 : 24, (wide ? 33 : 54) + i * 80, wide ? span - 190 : span - 53, wide ? 31 : 17, serif)}
      </View>)}
      {block(15, 96, span - 30, 1, foreground)}
    </>;
  },
  dayBalance: ({ ink, block, day, date, month, span, wide, accent, foreground }) => {
    const total = monthEnd(date).getDate();
    const remaining = total - day;
    const half = (span - 40) / 2;
    return <>
      {ink(month, 18, 19, span - 36, 20, serif)}
      {block(18, 105, span - 36, 5, accent, 2)}
      {block(18, 105, (span - 36) * day / total, 5, foreground, 2)}
      {ink(day, 18, 49, half, wide ? 41 : 32, serif)}
      {ink(remaining, span - half - 18, 49, half, wide ? 41 : 32, { ...serif, textAlign: 'right' })}
      {ink('GEÇEN', 18, 127, half, 10, mono)}
      {ink('KALAN', span - half - 18, 127, half, 10, { ...mono, textAlign: 'right' })}
      {ink(total + ' günlük ay', 18, 162, span - 36, 11, { ...centered })}
    </>;
  },
  decadeTrack: ({ ink, block, year, span, wide, foreground, background, accent }) => {
    const first = year - year % 10;
    const width = (span - 36) / 5;
    return <>
      {ink(first + '–' + (first + 9), 18, 20, span - 36, wide ? 36 : 21, mono)}
      {Array.from({ length: 10 }, (_, i) => {
        const active = first + i === year;
        const x = 18 + i % 5 * width;
        const y = 72 + Math.floor(i / 5) * 52;
        return <View key={i}>
          {block(x, y, width - 3, 45, active ? foreground : accent, 2)}
          {ink(wide ? first + i : '’' + two((first + i) % 100), x, y + 15, width - 3, wide ? 13 : 10,
            { ...mono, ...centered, color: active ? background : foreground })}
        </View>;
      })}
    </>;
  },
  monthCenter: ({ ink, block, date, day, month, span, wide, accent, foreground }) => {
    const middle = Math.ceil(monthEnd(date).getDate() / 2);
    const distance = day - middle;
    const width = span - 46;
    const pointer = 23 + width / 2 + distance * width / 34;
    return <>
      {ink(day + ' ' + month, 18, 24, span - 36, wide ? 34 : 22, serif)}
      {block(23, 108, width, 3, accent, 2)}
      {block(span / 2, 95, 2, 29, accent)}
      {block(pointer - 6, 103, 12, 12, foreground, 7)}
      {ink(distance === 0 ? 'Tam ortası' : Math.abs(distance) + (distance < 0 ? ' gün önce' : ' gün sonra'), 18, 141, span - 36, 16, centered)}
      {ink('AY ORTASINA GÖRE', 17, 170, span - 34, 9, { ...mono, ...centered })}
    </>;
  },
  workWeek: ({ ink, block, date, day, month, span, wide, foreground, accent, background }) => {
    const current = (date.getDay() + 6) % 7;
    const labels = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu'];
    const stride = (span - 34) / 5;
    return <>
      {ink(day + ' ' + month, 18, 18, span - 36, wide ? 29 : 21, serif)}
      {labels.map((label, i) => <View key={label}>
        {block(17 + i * stride, 70, stride - 4, 66, i <= current ? foreground : accent, 11)}
        {ink(label, 17 + i * stride, 96, stride - 4, wide ? 16 : 10,
          { ...centered, color: i <= current ? background : foreground })}
      </View>)}
      {ink(current > 4 ? 'HAFTA SONU' : 'HAFTA İÇİ', 18, 159, span - 36, 12, mono)}
      {current > 4 && block(span - 31, 162, 13, 13, accent, 7)}
    </>;
  },
  weekRange: ({ ink, block, date, span, wide, foreground, accent }) => {
    const days = weekDays(dateKey(date));
    const first = fromKey(days[0]);
    const last = fromKey(days[6]);
    return <>
      {block(18, 35, 4, 130, foreground)}
      {block(18, 35, 18, 2, foreground)}{block(18, 164, 18, 2, foreground)}
      {ink('PAZARTESİ', 38, 30, span - 54, 9, mono)}
      {ink(dayAndMonth(first), 38, 49, span - 54, wide ? 35 : 20, serif)}
      {block(38, 100, span - 54, 1, accent)}
      {ink('PAZAR', 38, 113, span - 54, 9, mono)}
      {ink(dayAndMonth(last), 38, 131, span - 54, wide ? 35 : 20, serif)}
    </>;
  },
  daysInYear: ({ ink, block, year, span, wide, accent, foreground }) => {
    const leap = new Date(year, 2, 0).getDate() === 29;
    return <>
      {ink(year, 15, 16, span - 30, 27, serif)}
      {block(15, 59, wide ? 159 : 78, 109, accent, 4)}
      {block(wide ? 183 : 99, 59, wide ? span - 199 : 85, 109, '#F0F3EA', 4)}
      {ink(28, 16, 77, wide ? 157 : 76, wide ? 44 : 30, { ...mono, ...centered })}
      {ink(leap ? '29' : '—', wide ? 184 : 99, 77, wide ? span - 201 : 85, wide ? 44 : 30, { ...mono, ...centered })}
      {ink('ŞUBAT', 16, 131, wide ? 157 : 76, 9, { ...mono, ...centered })}
      {ink(leap ? 'ARTIK GÜN' : 'EK GÜN YOK', wide ? 184 : 99, 131, wide ? span - 201 : 85, 9, { ...mono, ...centered })}
      {block(16, 180, span - 32, 2, foreground)}
    </>;
  },
  futureDates: ({ ink, block, date, span, wide, accent, foreground, background }) => {
    const width = wide ? (span - 48) / 3 : span - 32;
    return <>
      {ink('BUGÜNDEN SONRA', 16, 15, span - 32, 11, mono)}
      {[7, 14, 21].map((offset, i) => {
        const item = shifted(date, offset);
        const x = 16 + (wide ? i * (width + 8) : 0);
        const y = wide ? 48 + i * 9 : 44 + i * 46;
        return <View key={offset}>
          {block(x, y, width, wide ? 110 : 38, i === 2 ? foreground : accent, 6)}
          {ink('+' + offset, x + 7, y + 11, wide ? width - 14 : 41, wide ? 16 : 11, { ...mono, color: i === 2 ? background : foreground })}
          {ink(dayAndMonth(item), x + (wide ? 7 : 51), y + (wide ? 57 : 9), width - (wide ? 14 : 59), wide ? 16 : 13, { ...serif, color: i === 2 ? background : foreground })}
        </View>;
      })}
    </>;
  },
} satisfies Record<string, GalleryLayout>;
