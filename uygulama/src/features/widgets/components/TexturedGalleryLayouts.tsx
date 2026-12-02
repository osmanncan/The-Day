import { View } from 'react-native';
import { dateKey, eventsOn, isEventCompleted, weekDays } from '@/features/calendar/utils/date';
import { getEventCategory } from '@/features/calendar/types';
import { type } from '@/shared/theme';
import type { GalleryLayout } from './galleryCanvas';
import { centered, two } from './galleryCanvas';

const serif = { fontFamily: type.editorial };
const mono = { fontFamily: type.mono };
const edge = (color: string) => ({ borderColor: color, borderWidth: 1 });
const rotate = (degrees: number) => ({ transform: [{ rotate: degrees + 'deg' }] });
const weekdays = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pa'];

export const texturedLayouts = {
  leatherTag: ({ ink, block, day, month, weekday, span, wide, accent, foreground, background }) => <>
    {block(17, 46, span - 34, 125, accent, 17)}
    {block(24, 53, span - 48, 111, 'transparent', 12, { ...edge(foreground), borderStyle: 'dashed' })}
    {block(span - 49, 94, 17, 17, background, 10)}
    {block(span - 40, 99, 52, 4, foreground, 1, rotate(-12))}
    {ink(two(day), 35, 61, wide ? 130 : 79, wide ? 64 : 39, serif)}
    {ink(month, wide ? 168 : 35, wide ? 78 : 112, wide ? span - 230 : 106, wide ? 31 : 17, serif)}
    {ink(weekday, wide ? 169 : 35, wide ? 120 : 138, 107, 11)}
  </>,
  colorHorizon: ({ ink, block, day, month, year, span, wide, accent, background }) => <>
    {block(0, 0, span, 72, '#F2D5B7')}
    {block(0, 72, span, 59, accent)}
    {block(0, 131, span, 69, '#71596E')}
    {ink(two(day), 18, 8, wide ? 154 : 103, 48, { ...serif, fontStyle: 'italic' })}
    {ink(month, wide ? 140 : 18, 85, wide ? span - 158 : 165, wide ? 29 : 20, serif)}
    {ink(year, span - 91, 149, 73, 20, { ...mono, color: background })}
  </>,
  inkSpill: ({ ink, block, day, month, span, wide, accent, foreground, background }) => <>
    {block(wide ? 36 : 21, 25, wide ? 168 : 143, 138, foreground, 66, rotate(-23))}
    {block(wide ? 139 : 118, 105, wide ? 55 : 37, 46, foreground, 24, rotate(22))}
    {[0, 1, 2].map(i => <View key={i}>{block((wide ? 202 : 158) + i * 9, 63 + i * 14, 11 - i * 2, 11 - i * 2, accent, 6)}</View>)}
    {ink(two(day), wide ? 59 : 42, 56, wide ? 119 : 103, wide ? 74 : 54, { ...serif, ...centered, color: background })}
    {ink(month, wide ? 259 : 22, wide ? 92 : 169, wide ? span - 275 : 156, wide ? 30 : 17, serif)}
  </>,
  topographic: ({ ink, block, day, month, weekday, span, wide, accent, background }) => <>
    {Array.from({ length: 6 }, (_, i) => {
      const width = (wide ? 234 : 166) - i * 21;
      return <View key={i}>{block((wide ? span - 268 : 24) + i * 10, 13 + i * 10, width, 132 - i * 16,
        'transparent', 25 + i * 2, { ...edge(accent), ...rotate(-11), opacity: .7 })}</View>;
    })}
    {block(15, wide ? 46 : 109, wide ? 143 : span - 30, wide ? 114 : 72, background, 6)}
    {ink(day + ' ' + month, 22, wide ? 74 : 121, wide ? 130 : span - 44, wide ? 22 : 20, serif)}
    {ink(weekday, 22, wide ? 116 : 156, wide ? 130 : span - 44, 11, mono)}
  </>,
  mosaicDisc: ({ ink, block, day, month, span, wide, accent, foreground }) => {
    const x = wide ? span - 121 : 100;
    const y = wide ? 101 : 85;
    return <>
      {block(x - 63, y - 63, 126, 126, '#D9E5DB', 64)}
      {Array.from({ length: 14 }, (_, i) => {
        const angle = i * Math.PI / 7;
        return <View key={i}>{block(x + Math.cos(angle) * 51 - 5, y + Math.sin(angle) * 51 - 5, 10, 10,
          i % 2 ? accent : foreground, 2, rotate(i * 360 / 14))}</View>;
      })}
      {ink(two(day), x - 40, y - 29, 80, 43, { ...serif, ...centered })}
      {ink(month, wide ? 23 : 15, wide ? 81 : 157, wide ? 189 : span - 30, wide ? 34 : 22, { ...serif, ...(wide ? {} : centered) })}
    </>;
  },
  snowTracks: ({ ink, block, day, month, weekday, span, wide, accent, foreground }) => <>
    {Array.from({ length: 7 }, (_, i) => <View key={i}>
      {block((wide ? span - 198 : 120) + i * (wide ? 23 : 8), 24 + i * 23 + (i % 2) * 4, 10, 15, accent, 8, rotate(i % 2 ? -25 : 28))}
      {block((wide ? span - 199 : 120) + i * (wide ? 23 : 8), 19 + i * 23 + (i % 2) * 4, 7, 6, accent, 6)}
    </View>)}
    {ink(two(day), 21, 29, wide ? 168 : 86, wide ? 88 : 58, serif)}
    {ink(month, 23, 130, wide ? 153 : 123, 20, serif)}
    {ink(weekday, 23, 159, wide ? 152 : 131, 11)}
    {block(23, 182, 33, 2, foreground, 2)}
  </>,
  paperLantern: ({ ink, block, day, month, weekday, span, wide, accent }) => <>
    {block(wide ? span - 106 : 152, 0, 1, 52, accent)}
    {block(wide ? span - 170 : 109, 51, wide ? 129 : 77, wide ? 97 : 68, '#D4866D', 31)}
    {[0, 1, 2, 3].map(i => <View key={i}>
      {block(wide ? span - 152 : 121, 65 + i * (wide ? 17 : 11), wide ? 94 : 52, 1, '#F1CBA4', 1, { opacity: .8 })}
    </View>)}
    {block(wide ? span - 106 : 147, wide ? 146 : 117, 3, 25, accent)}
    {ink(two(day), 18, wide ? 43 : 19, wide ? 168 : 85, wide ? 70 : 44, serif)}
    {ink(month, 19, wide ? 129 : 127, wide ? 193 : 143, wide ? 24 : 20, serif)}
    {ink(weekday, 19, 159, 131, 11)}
  </>,
  prism: ({ ink, block, day, month, year, span, wide, accent }) => <>
    {block(wide ? span - 182 : 102, 33, wide ? 115 : 61, wide ? 115 : 61, accent, 4, rotate(45))}
    {block(wide ? span - 148 : 118, 54, wide ? 80 : 47, wide ? 80 : 47, '#A8BCCA', 4, { ...rotate(14), opacity: .8 })}
    {block(wide ? span - 106 : 135, 76, wide ? 65 : 41, wide ? 65 : 41, '#D9A7AB', 4, { ...rotate(-26), opacity: .82 })}
    {ink(two(day), 19, 21, wide ? 154 : 76, wide ? 77 : 50, mono)}
    {ink(month, 19, 116, wide ? 184 : 135, wide ? 28 : 19, serif)}
    {ink(year, 20, 157, 80, 12, mono)}
  </>,
  woodgrain: ({ ink, block, day, month, year, span, wide, accent, foreground }) => <>
    {Array.from({ length: 9 }, (_, i) => <View key={i}>
      {block(-19, 18 + i * 19, span + 38, 1 + i % 3, accent, 2, { ...rotate(i % 2 ? -7 : -4), opacity: .54 })}
    </View>)}
    {block(wide ? 62 : 17, 55, wide ? span - 124 : span - 34, 88, '#DBC2A3', 5, edge(foreground))}
    {ink(day + ' ' + month, 20, 67, span - 40, wide ? 37 : 20, { ...serif, ...centered })}
    {ink(year, 20, 113, span - 40, 11, { ...mono, ...centered })}
  </>,
  musicStaff: ({ ink, block, day, month, date, span, wide, accent, foreground }) => {
    const x = wide ? span - 151 : 111;
    const y = 90 + (date.getDay() % 5) * 10;
    return <>
      {ink(day + ' ' + month, 17, 18, span - 34, wide ? 33 : 22, serif)}
      {[86, 98, 110, 122, 134].map(line => <View key={line}>{block(17, line, span - 34, 1, accent)}</View>)}
      {block(x, y, 23, 15, foreground, 11, rotate(-20))}
      {block(x + 19, y - 33, 3, 41, foreground)}
      {block(x + 19, y - 35, 19, 4, foreground, 2, rotate(21))}
      {ink('TAKVİM', 18, 161, span - 36, 10, mono)}
    </>;
  },
  pinboard: ({ ink, block, day, month, weekday, wide, accent }) => <>
    {block(wide ? 46 : 26, 29, wide ? 152 : 108, 114, '#D3DDBE', 3, rotate(-10))}
    {block(wide ? 223 : 50, wide ? 68 : 94, wide ? 151 : 130, wide ? 96 : 83, '#F5EBD0', 3, rotate(6))}
    {block(wide ? 113 : 70, 24, 13, 13, accent, 9)}
    {block(wide ? 287 : 108, wide ? 63 : 91, 12, 12, '#578684', 8)}
    {ink(two(day), wide ? 68 : 43, 47, wide ? 104 : 82, wide ? 60 : 37, serif)}
    {ink(month, wide ? 235 : 60, wide ? 91 : 111, wide ? 135 : 111, wide ? 25 : 18, serif)}
    {ink(weekday, wide ? 235 : 60, wide ? 132 : 147, wide ? 135 : 111, 11)}
  </>,
  dialCaliper: ({ ink, block, day, date, month, span, wide, accent, foreground }) => {
    const total = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    const tick = (span - 40) / (total - 1);
    return <>
      {ink(day + ' ' + month, 19, 25, span - 38, wide ? 37 : 22, mono)}
      {block(19, 110, span - 38, 2, foreground)}
      {Array.from({ length: total }, (_, i) => <View key={i}>
        {block(20 + i * tick, i + 1 === day ? 80 : 110, i + 1 === day ? 3 : 1, i + 1 === day ? 60 : i % 5 === 0 ? 23 : 12,
          i + 1 === day ? foreground : accent)}
      </View>)}
      {ink('01', 19, 152, 64, 11, mono)}
      {ink(total, span - 69, 152, 49, 11, { ...mono, textAlign: 'right' })}
    </>;
  },
  mirrorDate: ({ ink, block, day, month, weekday, span, wide, accent, background }) => <>
    {block(0, 0, wide ? span / 2 : span, wide ? 200 : 100, '#4A3B55')}
    {block(wide ? span / 2 : 0, wide ? 0 : 100, wide ? 2 : span, wide ? 200 : 2, accent)}
    {ink(two(day), 16, wide ? 53 : 20, wide ? span / 2 - 29 : span - 32, wide ? 73 : 54, { ...serif, ...centered })}
    {ink(month, wide ? span / 2 + 12 : 16, wide ? 62 : 116, wide ? span / 2 - 24 : span - 32, wide ? 33 : 25, { ...serif, ...centered })}
    {ink(weekday, wide ? span / 2 + 12 : 16, wide ? 122 : 158, wide ? span / 2 - 24 : span - 32, 11, centered)}
    {block(wide ? span / 2 - 23 : span / 2 - 15, wide ? 164 : 96, 30, 7, background, 4)}
  </>,
  floorPlan: ({ ink, block, day, month, weekday, span, wide, foreground, accent }) => <>
    {block(13, 13, span - 26, 174, 'transparent', 1, edge(foreground))}
    {block(wide ? 193 : 105, 13, 3, 128, foreground)}
    {block(13, 139, span - 26, 2, foreground)}
    {block(wide ? 194 : 106, 53, wide ? span - 208 : 80, 2, foreground)}
    {block(24, 142, wide ? 58 : 45, 43, accent)}
    {ink(two(day), 24, 35, wide ? 156 : 77, wide ? 85 : 48, serif)}
    {ink(month, wide ? 212 : 114, 73, wide ? span - 230 : 70, wide ? 25 : 12, mono)}
    {ink(weekday, wide ? 212 : 80, 155, wide ? span - 229 : span - 93, 11, mono)}
  </>,
  weekLoad: ({ ink, block, date, events, span, wide, accent, foreground }) => {
    const days = weekDays(dateKey(date));
    const counts = events ? days.map(key => eventsOn(events, key).length) : [2, 1, 4, 2, 3, 1, 0];
    const stride = (span - 32) / 7;
    const maximum = Math.max(1, ...counts);
    const current = (date.getDay() + 6) % 7;
    return <>
      {ink('BU HAFTA', 16, 18, wide ? 135 : 91, 13, mono)}
      {events === undefined && ink('ÖRNEK', span - 58, 20, 42, 9, { ...mono, color: accent })}
      {block(16, 147, span - 32, 1, accent)}
      {counts.map((count, i) => {
        const height = Math.max(3, count / maximum * 76);
        const x = 16 + i * stride;
        return <View key={weekdays[i]}>
          {block(x + 3, 146 - height, stride - 6, height, i === current ? accent : '#60718A', 4)}
          {ink(count, x, 127 - height, stride, count.toString().length > 3 ? 8 : 10, { ...centered, ...mono, color: foreground })}
          {ink(weekdays[i], x, 159, stride, wide ? 12 : 9, centered)}
        </View>;
      })}
    </>;
  },
  nextAgenda: ({ ink, block, date, events, span, wide, day, month, accent, foreground }) => {
    const key = dateKey(date);
    const time = two(date.getHours()) + ':' + two(date.getMinutes());
    const rows = events ? eventsOn(events, key)
      .filter(event => !event.allDay && (event.repeat !== 'Tekrarlama yok' || event.date === key) && event.start >= time && !isEventCompleted(event, key))
      .slice(0, 2).map(event => ({ time: event.start, title: event.title }))
      : [{ time: '11:00', title: 'Proje görüşmesi' }, { time: '16:30', title: 'Kısa yürüyüş' }];
    return <>
      {ink(day + ' ' + month, 16, 17, wide ? 232 : 112, wide ? 27 : 17, serif)}
      {events === undefined && ink('ÖRNEK', span - 57, 24, 41, 9, mono)}
      {!rows.length && ink('Sırada etkinlik yok', 16, 98, span - 32, 15, serif)}
      {rows.map((row, i) => <View key={i}>
        {block(16, 62 + i * 58, span - 32, 48, i ? '#D7DCCD' : accent, 10)}
        {ink(row.time, 25, 78 + i * 58, wide ? 84 : 42, wide ? 16 : 10, mono)}
        {block(wide ? 112 : 68, 74 + i * 58, 1, 25, foreground, 0, { opacity: .35 })}
        {ink(row.title, wide ? 126 : 76, 78 + i * 58, wide ? span - 151 : span - 101, wide ? 16 : 11)}
      </View>)}
    </>;
  },
  categoryStack: ({ ink, block, date, events, span, wide, accent }) => {
    const groups = new Map<string, number>();
    if (events) for (const event of eventsOn(events, dateKey(date))) {
      const category = getEventCategory(event.category);
      groups.set(category, (groups.get(category) ?? 0) + 1);
    }
    const entries: [string, number][] = events ? [...groups].sort((a, b) => b[1] - a[1]).slice(0, 3)
      : [['İş', 4], ['Kişisel', 2], ['Spor', 1]];
    const ratioMax = Math.max(1, ...entries.map(row => row[1]));
    return <>
      {ink('BUGÜN', 17, 18, 86, 13, mono)}
      {events === undefined && ink('ÖRNEK', span - 56, 23, 40, 9, mono)}
      {!entries.length && ink('Bugün etkinlik yok', 17, 92, span - 34, 15, serif)}
      {entries.map(([category, count], i) => {
        const y = 52 + i * 45;
        const width = span - 36;
        return <View key={category}>
          {ink(category, 17, y, width - 45, wide ? 14 : 11)}
          {ink(count, span - 58, y, 40, count.toString().length > 4 ? 9 : 12, { ...mono, textAlign: 'right' })}
          {block(17, y + 21, width, 8, '#E6D6E5', 4)}
          {block(17, y + 21, width * count / ratioMax, 8, i === 0 ? '#9576A0' : accent, 4)}
        </View>;
      })}
    </>;
  },
} satisfies Record<string, GalleryLayout>;
