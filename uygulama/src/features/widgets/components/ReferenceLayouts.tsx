import { StyleSheet, Text, View } from 'react-native';
import { dateKey, monthDays, monthLabel, occursOn } from '@/features/calendar/utils/date';
import { CalendarEvent } from '@/features/calendar/types';
import { WidgetStyle, WidgetTemplate } from '@/features/widgets/types';
import { type } from '@/shared/theme';

const demoBlocks = [
  { time: '09:00', title: 'Haftalık plan', minutes: 60, color: '#E2D5ED' },
  { time: '12:30', title: 'Öğle molası', minutes: 30, color: '#E9C5A9' },
  { time: '17:00', title: 'Yürüyüş', minutes: 45, color: '#D6DFCD' },
];
const weekdays = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pa'];
const arcOffsets = [20, 9, 2, 0, 2, 9, 20];

export function showsEvents(style: WidgetStyle) {
  return style === 'agenda' || style === 'timeBlocks' || style === 'monthDensity' || style === 'daySplit'
    || style === 'timeBands' || style === 'weekLoad' || style === 'nextAgenda' || style === 'categoryStack';
}

function minutesOfDay(time: string) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function ReferenceLayouts({ template, date, width, height, events }: {
  template: WidgetTemplate; date: Date; width: number; height: number; events?: readonly CalendarEvent[];
}) {
  const unit = Math.min(width / 200, height / 210);
  const wide = width >= 300;
  const { foreground, background, accent } = template;
  const day = date.getDate();
  const month = monthLabel(date);
  const label = (value: string | number, size: number, color = foreground, editorial = false, lines?: number) => (
    <Text allowFontScaling={false} numberOfLines={lines} style={{
      color, fontSize: size * unit, lineHeight: size * unit * 1.18, includeFontPadding: false,
      fontFamily: editorial ? type.editorial : type.bold,
    }}>{value}</Text>
  );

  switch (template.style) {
    case 'agenda':
    case 'timeBlocks': {
      const blocks = template.style === 'timeBlocks';
      const selectedDate = dateKey(date);
      const today = events?.filter(event => occursOn(event, selectedDate))
        .sort((a, b) => Number(b.allDay) - Number(a.allDay) || a.start.localeCompare(b.start));
      const rows = today?.slice(0, 3).map((event, index) => ({
        time: event.allDay ? 'Tüm gün' : event.start,
        title: event.title,
        minutes: event.allDay ? 60 : Math.min(60, Math.max(0, minutesOfDay(event.end) - minutesOfDay(event.start)) || 0),
        color: demoBlocks[index].color,
      })) ?? demoBlocks;
      const extra = (today?.length ?? 0) - 3;
      return <View style={[styles.stack, wide && styles.split]}>
        <View style={[wide ? styles.sidebar : styles.between, { gap: 5 }]}>
          {label(blocks ? `${day} ${month}` : 'Bugünün akışı', wide ? 23 : 18, foreground, true)}
          {events === undefined ? label('ÖRNEK', 9) : wide && extra > 0 && label(`+${extra} etkinlik`, 10)}
        </View>
        <View style={{ gap: 6 * unit, flex: wide ? 1 : undefined, minWidth: 0 }}>
          {rows.length === 0 && label('Bugün etkinlik yok.', 13)}
          {rows.map(({ time, title, minutes, color }, index) => <View key={index} style={[styles.event, { gap: 4 * unit }]}>
            <View style={{ width: 36 * unit }}>{label(time, 9)}</View>
            <View style={{ flex: 1, alignItems: 'flex-start' }}>
              <View style={{ width: blocks ? `${90 + minutes / 6}%` : '100%',
                padding: 5 * unit, borderRadius: 6 * unit, backgroundColor: blocks ? color : 'transparent',
                borderLeftWidth: blocks ? 0 : 2 * unit, borderLeftColor: accent }}>
                {label(title, 11, foreground, false, 1)}
              </View>
            </View>
          </View>)}
        </View>
        {!wide && extra > 0 && label(`+${extra} etkinlik`, 10)}
      </View>;
    }
    case 'weekArc': {
      const offset = (date.getDay() + 6) % 7;
      const weekday = date.toLocaleDateString('tr-TR', { weekday: 'long' });
      return <View style={[styles.stack, wide && styles.split]}>
        <View style={wide ? styles.sidebar : styles.between}>
          {label(month, 24, foreground, true)}{label(date.getFullYear(), 11)}
          {wide && label(weekday, 12)}
        </View>
        <View style={[styles.week, { flex: wide ? 1 : undefined, backgroundColor: accent, paddingVertical: (wide ? 17 : 9) * unit, borderRadius: 12 * unit }]}>
          {weekdays.map((name, index) => {
            const weekDate = new Date(date.getFullYear(), date.getMonth(), day - offset + index);
            const current = index === offset;
            return <View key={name} style={[styles.weekDay, { marginTop: arcOffsets[index] * unit, gap: 5 * unit }]}>
              {label(name, 9)}
              <View style={[styles.center, { width: 21 * unit, height: 21 * unit, borderRadius: 12 * unit, backgroundColor: current ? foreground : 'transparent' }]}>
                {label(weekDate.getDate(), 11, current ? background : foreground)}
              </View>
            </View>;
          })}
        </View>
        {!wide && label(weekday, 11)}
      </View>;
    }
    case 'monthDensity':
      return <View style={[styles.stack, wide && styles.split]}>
        <View style={wide ? styles.sidebar : styles.between}>{label(month, wide ? 24 : 20, foreground, true)}{label(events === undefined ? 'ÖRNEK' : 'ETKİNLİKLER', 9, accent)}</View>
        <View style={[styles.grid, wide && { flex: 1 }]}>
          {weekdays.map(name => <View key={name} style={[styles.cell, { height: 13 * unit }]}>{label(name, 8)}</View>)}
          {monthDays(date).map((dateCell, index) => {
            const number = dateCell?.getDate();
            const key = dateCell ? dateKey(dateCell) : '';
            const count = number === undefined ? 0 : events
              ? events.filter(event => occursOn(event, key)).length
              : (number * 11 + Math.floor(number / 3)) % 4;
            const level = Math.min(3, count);
            const current = number === day;
            const marker = (3 + level * 2) * unit;
            return <View key={index} accessible={number !== undefined}
              accessibilityLabel={number === undefined ? undefined : `${number} ${month}, ${count} etkinlik`}
              style={[styles.cell, { height: 19 * unit }]}>
              {number !== undefined && <>
                <View style={[styles.center, { width: 17 * unit, borderRadius: 3 * unit, backgroundColor: current ? accent : 'transparent' }]}>
                  {label(number, 9, current ? background : foreground)}
                </View>
                <View style={{ width: marker, height: 3 * unit, borderRadius: 2 * unit, backgroundColor: accent, opacity: level ? 0.35 + level * 0.2 : 0 }} />
              </>}
            </View>;
          })}
        </View>
      </View>;
    default:
      return null;
  }
}

const styles = StyleSheet.create({
  stack: { flex: 1, justifyContent: 'space-between' },
  split: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  sidebar: { width: 114, gap: 7 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  event: { flexDirection: 'row', alignItems: 'center' },
  week: { flexDirection: 'row', alignItems: 'flex-start' },
  weekDay: { flex: 1, alignItems: 'center' },
  center: { alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.28%', alignItems: 'center', justifyContent: 'center' },
});
