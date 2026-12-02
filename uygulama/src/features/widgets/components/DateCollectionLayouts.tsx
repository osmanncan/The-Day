import { StyleSheet, Text, TextStyle, View } from 'react-native';
import { monthLabel } from '@/features/calendar/utils/date';
import { WidgetStyle, WidgetTemplate } from '@/features/widgets/types';
import { type } from '@/shared/theme';

const layouts = new Set<WidgetStyle>([
  'departures', 'yearIndex', 'monthMarks', 'postcard', 'crossword', 'tide', 'quarter', 'fold', 'writtenDate',
]);

export function hasDateCollectionLayout(style: WidgetStyle) {
  return layouts.has(style);
}

const ones = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const tens = ['', 'on', 'yirmi', 'otuz'];
const shortMonth = (date: Date) => monthLabel(date).slice(0, 3).toLocaleUpperCase('tr-TR');
const twoDigits = (value: number) => String(value).padStart(2, '0');

export function DateCollectionLayouts({ template, date, width, height }: {
  template: WidgetTemplate; date: Date; width: number; height: number;
}) {
  const { foreground, background, accent } = template;
  const unit = Math.min(width / 200, height / 210);
  const wide = width >= 300;
  const day = date.getDate();
  const month = date.getMonth();
  const year = date.getFullYear();
  const weekday = date.toLocaleDateString('tr-TR', { weekday: 'long' });
  const offsetDate = (offset: number) => new Date(year, month, day + offset);
  const label = (value: string | number, size: number, style?: TextStyle) => (
    <Text allowFontScaling={false} style={{
      color: foreground, fontFamily: type.medium, fontSize: size * unit, lineHeight: size * unit * 1.22, includeFontPadding: false, ...style,
    }}>{value}</Text>
  );
  const mono = { fontFamily: type.mono };
  const serif = { fontFamily: type.editorial };
  const center = { ...styles.center, gap: 5 * unit };

  switch (template.style) {
    case 'departures':
      return <View style={styles.spread}>
        {label('GÜN PANOSU', 11, { ...mono, letterSpacing: unit, color: accent })}
        {[0, 1, 2, 3].map(offset => {
          const next = offsetDate(offset);
          return <View key={offset} style={[styles.row, { backgroundColor: offset === 0 ? '#364149' : '#29343A', padding: 6 * unit }]}>
            {label(next.toLocaleDateString('tr-TR', { weekday: 'long' }), 12, mono)}
            {label(`${twoDigits(next.getDate())} ${shortMonth(next)}`, 13, { ...mono, color: accent })}
          </View>;
        })}
      </View>;
    case 'yearIndex':
      return <View style={[styles.spread, wide && styles.split]}>
        <View style={wide ? styles.yearSidebar : styles.row}>{label(year, wide ? 39 : 26, serif)}{label(weekday, 11)}</View>
        <View style={{ gap: 4 * unit, flex: wide ? 1 : undefined }}>
          {[0, 4, 8].map(start => <View key={start} style={{ flexDirection: 'row', gap: 4 * unit }}>
            {Array.from({ length: 4 }, (_, column) => {
              const index = start + column;
              return <View key={index} style={[center, { flex: 1, height: 37 * unit, borderRadius: 5 * unit,
                borderWidth: StyleSheet.hairlineWidth, borderColor: accent, backgroundColor: index === month ? accent : background }]}>
                {label(shortMonth(new Date(year, index, 1)), 10)}
                {index === month && label(day, 11, { fontFamily: type.bold })}
              </View>;
            })}
          </View>)}
        </View>
      </View>;
    case 'monthMarks': {
      const total = new Date(year, month + 1, 0).getDate();
      return <View style={styles.spread}>
        {label(monthLabel(date), 23, serif)}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 * unit, maxWidth: wide ? 275 : undefined }}>
          {Array.from({ length: total }, (_, index) => <View key={index} style={{
            width: (wide ? 10 : 9) * unit, height: (wide ? 21 : 14) * unit, borderRadius: 2 * unit,
            backgroundColor: index < day ? foreground : accent,
            opacity: index === day - 1 ? 0.5 : 1,
          }} />)}
        </View>
        <View style={styles.row}>{label(`${day}. gün`, 12, mono)}{label(`${total - day} gün kaldı`, 11)}</View>
      </View>;
    }
    case 'postcard':
      return <View style={[styles.spread, { borderWidth: 1, borderColor: accent, padding: 10 * unit }]}>
        <View style={{ alignItems: 'flex-end', position: wide ? 'absolute' : 'relative', top: wide ? 10 : undefined, right: wide ? 10 : undefined }}>
          <View style={[center, { borderWidth: 2, borderStyle: 'dotted', borderColor: accent, padding: 5 * unit, minWidth: 48 * unit }]}>
            {label(day, 26, serif)}{label(shortMonth(date), 10, mono)}
          </View>
        </View>
        {label(weekday, wide ? 32 : 20, { ...serif, marginTop: wide ? 39 : 0, maxWidth: wide ? '72%' : undefined })}
        <View style={{ gap: 7 * unit, width: wide ? '68%' : '100%' }}>
          {[0.85, 0.65, 0.45].map(length => <View key={length} style={{ width: `${length * 100}%`, height: 1, backgroundColor: accent, opacity: 0.45 }} />)}
        </View>
      </View>;
    case 'crossword': {
      const letters = shortMonth(date).split('');
      const digits = twoDigits(day).split('');
      const blocks = ['', '', digits[0], '', '', letters[0], letters[1], letters[2], '', '', '', '', digits[1], '', ''];
      return <View style={[styles.spread, wide && styles.split]}>
        {wide ? <View style={styles.yearSidebar}>{label(weekday.toLocaleUpperCase('tr-TR'), 13, mono)}{label(year, 11, mono)}</View>
          : label(weekday.toLocaleUpperCase('tr-TR'), 12, mono)}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: (wide ? 230 : 150) * unit, alignSelf: 'center' }}>
          {blocks.map((value, index) => <View key={index} style={[styles.center, {
            width: '20%', height: (wide ? 43 : 31) * unit, borderWidth: StyleSheet.hairlineWidth, borderColor: foreground,
            backgroundColor: value ? background : foreground,
          }]}>{value !== '' && label(value, 18, mono)}</View>)}
        </View>
        {!wide && label(year, 11, mono)}
      </View>;
    }
    case 'tide':
      return <View style={styles.spread}>
        {label(monthLabel(date), 23, serif)}
        <View style={[styles.row, { alignItems: 'flex-end' }]}>
          {[-2, -1, 0, 1, 2].map((offset, index) => (
            <View key={offset} style={[center, { gap: 4 * unit, width: '18%' }]}>
              {label(offsetDate(offset).getDate(), 12)}
              <View style={{ width: '100%', height: [30, 49, 72, 52, 32][index] * unit * (wide ? 1.25 : 1),
                borderTopLeftRadius: 16 * unit, borderTopRightRadius: 16 * unit,
                backgroundColor: offset === 0 ? foreground : accent }} />
            </View>
          ))}
        </View>
        {label(weekday, 12)}
      </View>;
    case 'quarter':
      return <View style={{ flex: 1, gap: 4 * unit }}>
        {[0, 1, 2, 3].map(index => {
          const current = Math.floor(month / 3) === index;
          return <View key={index} style={[styles.row, {
            flex: current ? 2 : 1, paddingHorizontal: 8 * unit, backgroundColor: current ? accent : background,
            borderBottomWidth: StyleSheet.hairlineWidth, borderColor: accent,
          }]}>
            {label(`${index + 1}. ÇEYREK`, 10, mono)}
            {label(current ? `${day} ${shortMonth(date)}` : `${shortMonth(new Date(year, index * 3, 1))}–${shortMonth(new Date(year, index * 3 + 2, 1))}`, current ? 19 : 10, current ? serif : mono)}
          </View>;
        })}
      </View>;
    case 'fold':
      return <View style={[{ flex: 1 }, wide && { flexDirection: 'row' }]}>
        <View style={{ flex: 1.3, justifyContent: 'center', paddingLeft: 12 * unit, backgroundColor: accent, borderTopRightRadius: 32 * unit }}>
          {label(day, wide ? 80 : 52, serif)}
        </View>
        <View style={{ flex: 0.85, justifyContent: 'center', alignItems: 'flex-end', paddingRight: 11 * unit, borderBottomWidth: 2 * unit, borderColor: accent }}>
          {label(monthLabel(date), wide ? 24 : 19, serif)}{label(weekday, wide ? 14 : 11)}
        </View>
      </View>;
    case 'writtenDate': {
      const words = [tens[Math.floor(day / 10)], ones[day % 10]].filter(Boolean).join(' ');
      return <View style={styles.spread}>
        {label(weekday.toLocaleUpperCase('tr-TR'), 11, { color: accent, letterSpacing: unit })}
        <View>{label(words, wide ? 40 : 27, serif)}{label(monthLabel(date).toLocaleLowerCase('tr-TR'), wide ? 40 : 27, serif)}</View>
        <View style={{ borderTopWidth: 2, borderColor: accent, paddingTop: 6 * unit }}>{label(year, 12, mono)}</View>
      </View>;
    }
    default:
      return null;
  }
}

const styles = StyleSheet.create({
  spread: { flex: 1, justifyContent: 'space-between' },
  split: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  yearSidebar: { width: 105, gap: 7 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  center: { justifyContent: 'center', alignItems: 'center' },
});
