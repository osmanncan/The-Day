import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type TextStyle, type ViewStyle } from 'react-native';
import { dateKey, isEventCompleted, monthLabel, occursOn } from '@/features/calendar/utils/date';
import type { CalendarEvent } from '@/features/calendar/types';
import type { WidgetStyle, WidgetTemplate } from '@/features/widgets/types';
import { type } from '@/shared/theme';
import { calendarStudioArtwork, calendarStudioStyles } from './CalendarStudioLayouts';
import { printedLayouts } from './PrintedGalleryLayouts';
import { dateLayouts } from './DateGalleryLayouts';
import { texturedLayouts } from './TexturedGalleryLayouts';
import type { GalleryLayout } from './galleryCanvas';
import type { GalleryStyle } from '../data/galleryExpansion';
import { getSeriesEntry } from '../data/collectionSeries';
import { seriesArtwork } from './CollectionSeriesLayouts';

const galleryLayouts = {
  ...printedLayouts,
  ...dateLayouts,
  ...texturedLayouts,
} satisfies Record<GalleryStyle, GalleryLayout>;

function hasGalleryLayout(style: WidgetStyle): style is GalleryStyle {
  return Object.hasOwn(galleryLayouts, style);
}

const studioStyles = new Set<WidgetStyle>([
  'bookmark', 'isoWeek', 'weekend', 'swatches', 'ceramic', 'yearMeter',
  'daySplit', 'monthEnd', 'staircase', 'stainedGlass', 'dateCode', 'typePoster',
  ...calendarStudioStyles,
]);
export const hasStudioLayout = (style: WidgetStyle) => studioStyles.has(style) || hasGalleryLayout(style) || !!getSeriesEntry(style);

const dayLength = 86_400_000;
const pad = (value: number) => String(value).padStart(2, '0');
const upper = (value: string) => value.toLocaleUpperCase('tr-TR');
const weekdayName = (date: Date) => date.toLocaleDateString('tr-TR', { weekday: 'long' });
const relatedDay = (date: Date, offset: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset);

function isoWeek(date: Date) {
  const thursday = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  thursday.setUTCDate(thursday.getUTCDate() + 3 - (thursday.getUTCDay() + 6) % 7);
  const year = thursday.getUTCFullYear();
  return { year, week: Math.ceil(((thursday.getTime() - Date.UTC(year, 0, 1)) / dayLength + 1) / 7) };
}

export function StudioWidgetPreview({ template, date, width, height, events }: {
  template: WidgetTemplate; date: Date; width: number; height: number; events?: readonly CalendarEvent[];
}) {
  const scale = Math.min(width, height) / 200;
  const span = Math.min(416, width / scale);
  const wide = span >= 300;
  const { background, foreground, accent } = template;
  const day = date.getDate();
  const month = monthLabel(date);
  const weekDay = weekdayName(date);
  const year = date.getFullYear();
  const ink = (value: string | number, x: number, y: number, maxWidth: number, size: number, options: TextStyle = {}) => (
    <Text allowFontScaling={false} numberOfLines={1} style={[styles.ink, {
      left: x * scale, top: y * scale, width: maxWidth * scale, color: foreground,
      fontSize: size * scale, lineHeight: Math.ceil(size * 1.16 * scale), fontFamily: type.bold,
    }, options]}>{value}</Text>
  );
  const block = (x: number, y: number, w: number, h: number, color: string, radius = 0, extra: ViewStyle = {}) => (
    <View style={[styles.positioned, { left: x * scale, top: y * scale, width: w * scale, height: h * scale,
      backgroundColor: color, borderRadius: radius * scale }, extra]} />
  );
  const centered = { textAlign: 'center' } as const;
  const mono = { fontFamily: type.mono };
  const serif = { fontFamily: type.editorial };
  const full = span - 36;
  let artwork: ReactNode;
  let hint = '';

  switch (template.style) {
    case 'bookmark': {
      const panel = wide ? 120 : 70;
      const tomorrow = relatedDay(date, 1);
      artwork = <>
        {block(0, 0, panel, 200, accent)}
        {block(panel - 17, 151, 34, 34, background, 0, { transform: [{ rotate: '45deg' }] })}
        {ink(pad(day), 0, 59, panel, wide ? 64 : 44, { ...serif, ...centered })}
        {ink(upper(month), panel + 17, 25, span - panel - 28, wide ? 35 : 16, serif)}
        {ink(weekDay, panel + 17, wide ? 74 : 54, span - panel - 28, wide ? 20 : 13)}
        {block(panel + 17, 109, span - panel - 34, 1, foreground, 0, { opacity: 0.4 })}
        {ink('YARIN', panel + 17, 124, span - panel - 29, 10, mono)}
        {ink(`${tomorrow.getDate()} ${monthLabel(tomorrow)}`, panel + 17, 146, span - panel - 27, wide ? 24 : 13)}
      </>;
      break;
    }
    case 'isoWeek': {
      const { week, year } = isoWeek(date);
      artwork = <>
        {block(15, 14, 3, 172, foreground)}
        {ink('ISO / HAFTA', 29, 24, full - 12, 11, mono)}
        {ink(pad(week), 26, 44, wide ? 198 : 150, 92, mono)}
        {block(wide ? 219 : 29, wide ? 40 : 157, wide ? 1 : span - 51, wide ? 116 : 1, accent)}
        {ink(`${day} ${month}`, wide ? 244 : 29, wide ? 66 : 165, wide ? span - 261 : 98, wide ? 27 : 12)}
        {ink(year, wide ? 244 : 134, wide ? 109 : 165, wide ? 130 : 52, wide ? 18 : 11, mono)}
      </>;
      hint = `, ${week}. hafta`;
      break;
    }
    case 'weekend': {
      const upcoming = date.getDay() === 0 ? 0 : 6 - date.getDay();
      artwork = <>
        {block(12, 12, span - 24, 176, foreground, 15)}
        {ink(upcoming ? 'HAFTA SONUNA' : 'HAFTA SONU', 21, 24, span - 42, 13, { ...centered, color: background, ...mono })}
        {block(wide ? 50 : 35, 49, wide ? 139 : 130, 91, accent, 10)}
        {ink(pad(upcoming), wide ? 50 : 35, 55, wide ? 139 : 130, 63, { ...centered, color: '#FFF5DF', ...mono })}
        {ink(upcoming ? 'GÜN KALDI' : 'BUGÜN', wide ? 218 : 24, wide ? 70 : 155, wide ? span - 240 : 152, wide ? 22 : 12,
          { color: background, ...centered })}
        {wide && ink(`${day} ${month}`, 218, 108, span - 240, 14, { color: background, ...centered })}
      </>;
      hint = upcoming ? `, hafta sonuna ${upcoming} gün` : ', hafta sonu';
      break;
    }
    case 'swatches': {
      const bridges = [
        { label: 'YIL', value: String(year), color: '#E9C5B7' },
        { label: 'AY', value: upper(month), color: accent },
        { label: 'GÜN', value: pad(day), color: '#EEE3CC' },
      ];
      artwork = <>{bridges.map((sample, index) => {
        const x = 15 + (wide ? index * (span - 36) / 3 : index * 12);
        const y = wide ? 21 + index * 10 : 19 + index * 44;
        const w = wide ? (span - 49) / 3 : 158 - index * 7;
        return <View key={sample.label}>
          {block(x, y, w, wide ? 129 : 73, sample.color, 12)}
          {block(x + 10, y + 11, 8, 8, foreground, 4, { opacity: 0.6 })}
          {ink(sample.label, x + 25, y + 9, w - 32, 10, mono)}
          {ink(sample.value, x + 12, y + (wide ? 51 : 21), w - 22, index === 1 ? (wide ? 17 : 15) : (wide ? 37 : 21), serif)}
        </View>;
      })}</>;
      break;
    }
    case 'ceramic': {
      artwork = <>
        {block(12, 12, wide ? 186 : 107, 110, accent, 30)}
        {ink(pad(day), wide ? 37 : 27, 33, wide ? 122 : 80, wide ? 64 : 46, serif)}
        {block(wide ? 210 : 130, 12, wide ? span - 222 : 58, 57, '#BE8C72', 22)}
        {block(wide ? 210 : 130, 78, wide ? span - 222 : 58, 44, '#D7C6A1', 22)}
        {ink(year, wide ? 210 : 130, 31, wide ? span - 222 : 58, wide ? 18 : 11, { ...centered, ...mono, color: '#202E2B' })}
        {ink(wide ? weekDay : weekDay.slice(0, 3), wide ? 210 : 130, 91, wide ? span - 222 : 58, wide ? 16 : 11, centered)}
        {block(12, 132, span - 24, 56, foreground, 24)}
        {ink(month, 30, 145, span - 58, wide ? 23 : 18, { color: background })}
      </>;
      break;
    }
    case 'yearMeter': {
      const current = Date.UTC(year, date.getMonth(), day);
      const elapsed = Math.round((current - Date.UTC(year, 0, 1)) / dayLength) + 1;
      const length = Math.round((Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / dayLength);
      const ratio = elapsed / length;
      artwork = <>
        {ink(`${year} / YILIN GÜNÜ`, 18, 20, full, 11, mono)}
        {ink(elapsed, 16, 38, wide ? 220 : 132, wide ? 80 : 64, mono)}
        {ink(`/${length}`, wide ? 224 : 138, wide ? 78 : 72, wide ? 150 : 54, wide ? 30 : 16, { ...mono, color: accent })}
        {block(18, 134, full, 12, '#365451', 6)}
        {block(18, 134, Math.max(2, full * ratio), 12, accent, 6)}
        {ink(`${length - elapsed} gün kaldı`, 18, 154, full, wide ? 16 : 13)}
      </>;
      hint = `, yılın ${elapsed}. günü`;
      break;
    }
    case 'daySplit': {
      const today = events?.filter(event => occursOn(event, dateKey(date)) && !isEventCompleted(event, dateKey(date)));
      const before = today?.filter(event => !event.allDay && event.start < '12:00').length ?? 2;
      const after = today?.filter(event => !event.allDay && event.start >= '12:00').length ?? 3;
      const allDay = today?.filter(event => event.allDay).length ?? 1;
      const tile = (span - 43) / 2;
      artwork = <>
        {ink(`${day} ${month}`, 17, 14, wide ? 235 : 106, wide ? 23 : 17, serif)}
        {events === undefined && ink('ÖRNEK', span - 62, 21, 49, 8, mono)}
        {block(17, 52, tile, 104, '#E5CDA4', 12)}
        {block(26 + tile, 52, tile, 104, foreground, 12)}
        {ink('ÖNCE 12', 17, 63, tile, wide ? 13 : 9, centered)}
        {ink('SONRA 12', 26 + tile, 63, tile, wide ? 13 : 9, { ...centered, color: background })}
        {ink(before, 17, 82, tile, wide ? 53 : 36, centered)}
        {ink(after, 26 + tile, 82, tile, wide ? 53 : 36, { ...centered, color: background })}
        {ink(`${allDay} tüm gün`, 18, 168, full, 12, mono)}
      </>;
      hint = `, ${before} öğleden önce, ${after} öğleden sonra, ${allDay} tüm gün`;
      break;
    }
    case 'monthEnd': {
      const next = new Date(year, date.getMonth() + 1, 1);
      const left = new Date(year, date.getMonth() + 1, 0).getDate() - day;
      const half = span / 2;
      artwork = <>
        {block(half, 0, half, 200, accent)}
        {ink('BU AY', 0, 24, half, 11, { ...centered, ...mono })}
        {ink('SIRADAKİ AY', half, 24, half, 10, { ...centered, ...mono })}
        {ink(month, 8, 56, half - 16, wide ? 32 : 15, { ...centered, ...serif })}
        {ink(monthLabel(next), half + 8, 56, half - 16, wide ? 32 : 15, { ...centered, ...serif })}
        {block(half - 35, 114, 70, 48, foreground, 14)}
        {ink(left ? `${left} gün` : 'Son gün', half - 35, 128, 70, 13, { ...centered, color: background })}
      </>;
      hint = `, ayın bitmesine ${left} gün`;
      break;
    }
    case 'staircase': {
      const steps = ['Dün', 'Bugün', 'Yarın'];
      const stepWidth = (span - 34) / 3;
      artwork = <>
        {ink(month, 17, 17, full, 22, serif)}
        {steps.map((label, index) => {
          const tile = relatedDay(date, index - 1);
          const x = 17 + index * stepWidth;
          const top = 103 - index * 22;
          const current = index === 1;
          return <View key={label}>
            {block(x, top, stepWidth - 3, 82, current ? foreground : accent, 10)}
            {ink(label, x + 3, top + 9, stepWidth - 9, wide ? 13 : 9, { ...centered, color: current ? background : foreground })}
            {ink(pad(tile.getDate()), x + 3, top + 27, stepWidth - 9, wide ? 35 : 23, { ...centered, color: current ? background : foreground })}
          </View>;
        })}
      </>;
      break;
    }
    case 'stainedGlass': {
      const x = span / 2 - 68;
      artwork = <>
        {block(-23, 14, span * 0.49, 66, '#456D62', 5, { transform: [{ rotate: '-24deg' }] })}
        {block(span * 0.67, -18, span * 0.41, 127, accent, 4, { transform: [{ rotate: '34deg' }] })}
        {block(-14, 132, span * 0.55, 79, '#AD775F', 5, { transform: [{ rotate: '19deg' }] })}
        {block(span * 0.58, 126, span * 0.50, 94, '#527E77', 4, { transform: [{ rotate: '-24deg' }] })}
        {block(x, 45, 136, 112, background, 5)}
        {ink(pad(day), x, 54, 136, 56, { ...centered, ...serif })}
        {ink(upper(month), x, 123, 136, 13, { ...centered, ...mono })}
      </>;
      break;
    }
    case 'dateCode': {
      const fields = [{ label: 'GÜN', value: pad(day) }, { label: 'AY', value: pad(date.getMonth() + 1) }, { label: 'YIL', value: String(year) }];
      const field = (span - 38) / 3;
      artwork = <>
        {ink(upper(weekDay), 18, 21, full, 12, { ...mono, color: accent })}
        {fields.map(({ label, value }, index) => {
          const column = 15 + index * (field + 4);
          return <View key={label}>
            {block(column, 59, field, 93, '#3D3747', 7)}
            {ink(value, column + 2, 76, field - 4, wide ? 34 : index === 2 ? 16 : 24, { ...centered, ...mono })}
            {ink(label, column, 126, field, 9, { ...centered, ...mono, color: accent })}
          </View>;
        })}
      </>;
      break;
    }
    case 'typePoster': {
      const title = upper(weekDay);
      const font = Math.min(wide ? 65 : 33, full / (title.length * 0.76));
      artwork = <>
        {block(0, 0, span, 49, foreground)}
        {ink(`${day} ${upper(month)}`, 17, 17, full, 13, { color: background, ...mono })}
        {block(15, 71, 4, 76, accent)}
        {ink(title, 25, wide ? 63 : 79, span - 35, font, serif)}
        {block(18, 158, full, 1, foreground, 0, { opacity: 0.5 })}
        {ink(year, 18, 167, full, 12, mono)}
      </>;
      break;
    }
    default: {
      const series = getSeriesEntry(template.style);
      if (series) {
        ({ artwork, hint } = seriesArtwork({
          date, day, month, weekday: weekDay, year, span, wide, background, foreground, accent, ink, block, events,
        }, series));
        break;
      }
      if (hasGalleryLayout(template.style)) {
        artwork = galleryLayouts[template.style]({
          date, day, month, weekday: weekDay, year, span, wide, background, foreground, accent, ink, block, events,
        });
        break;
      }
      const calendarArtwork = calendarStudioArtwork({ template, date, span, wide, ink, block, events });
      if (!calendarArtwork) return null;
      artwork = calendarArtwork.artwork;
      hint = calendarArtwork.hint ?? '';
    }
  }

  return <View accessible accessibilityRole="image" accessibilityLabel={`${template.name}, ${day} ${month} ${year}${hint}`}
    style={[styles.frame, { width, height, backgroundColor: background, borderRadius: 19 * scale }]}>
    <View testID={`studio-art-${template.id}`} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={{ width: span * scale, height: 200 * scale }}>
      {artwork}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  positioned: { position: 'absolute' },
  ink: { position: 'absolute', includeFontPadding: false },
});
