import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { WidgetTemplate } from '@/features/widgets/types';
import { monthLabel } from '@/features/calendar/utils/date';
import { type } from '@/shared/theme';

/** Additional compositions share the template palette and real preview date. */
export function CollectionLayouts({ template: w, date, width, height }: {
  template: WidgetTemplate; date: Date; width: number; height: number;
}) {
  const scale = Math.min(width / 200, height / 210);
  const wide = width >= 300;
  const day = String(date.getDate()).padStart(2, '0');
  const month = monthLabel(date).toLocaleUpperCase('tr-TR');
  const weekday = date.toLocaleDateString('tr-TR', { weekday: 'long' });
  const text = (value: string, size: number, bold = false) => (
    <Text allowFontScaling={false} style={{ color: w.foreground, fontFamily: bold ? type.bold : type.medium,
      fontSize: size * scale, lineHeight: size * scale * 1.25, includeFontPadding: false }}>{value}</Text>
  );

  if (w.style === 'flip') return <View style={[styles.fill, wide && { flexDirection: 'row', gap: 20 }]}>
    <View style={wide ? styles.flipSidebar : styles.row}>
      {text(month, wide ? 20 : 12, true)}{text(String(date.getFullYear()), wide ? 14 : 10)}
      {wide && text(weekday, 14)}
    </View>
    <View style={[styles.digits, { gap: 6 * scale }]}>
      {day.split('').map((digit, index) => <View key={index} style={[styles.digit, { backgroundColor: '#F7F2E9', borderRadius: 8 * scale }]}>
        <View style={[styles.binding, { backgroundColor: w.accent, width: 4 * scale, height: 12 * scale }]} />
        {text(digit, 68, true)}
        <View style={[styles.seam, { backgroundColor: w.background }]} />
      </View>)}
    </View>
    {!wide && <View style={styles.center}>{text(weekday, 13)}</View>}
  </View>;

  if (w.style === 'week') {
    const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - (date.getDay() + 6) % 7);
    return <View style={styles.fill}>
      <View style={styles.row}>{text(month, wide ? 16 : 11, true)}{text(String(date.getFullYear()), 10)}</View>
      <View style={[styles.row, { flex: 1 }]}>{!wide && text(day, 72, true)}{text(weekday, wide ? 33 : 12, wide)}</View>
      <View style={[styles.row, { borderTopWidth: 1, borderColor: w.accent, paddingTop: 10 * scale }]}>
        {['P', 'S', 'Ç', 'P', 'C', 'C', 'P'].map((name, index) => {
          const item = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index);
          const today = item.getTime() === new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
          return <View key={index} style={[styles.center, { flex: 1, gap: 5 * scale, padding: 3 * scale, borderRadius: 7, backgroundColor: today ? '#FFFFFFAA' : 'transparent' }]}>
            {text(name, 9)}{text(String(item.getDate()), wide ? 17 : 11, today)}
          </View>;
        })}
      </View>
    </View>;
  }

  if (w.style === 'landscape') return <View style={styles.fill}>
    <Svg pointerEvents="none" width={wide ? '63%' : '100%'} height={wide ? '84%' : '35%'} viewBox="0 0 200 80" preserveAspectRatio="none" style={styles.hills}>
      <Path d="M0 48 Q45 -15 95 38 T200 20 V80 H0Z" fill={w.accent} opacity={0.55} />
      <Path d="M0 70 Q60 15 115 55 T200 38 V80 H0Z" fill={w.foreground} opacity={0.8} />
    </Svg>
    <View style={styles.row}>{text(month, wide ? 15 : 11, true)}{text(String(date.getFullYear()), 10)}</View>
    <View style={wide ? styles.valleyDate : { marginTop: 8 * scale }}>
      {text(day, wide ? 66 : 56)}{text(weekday, wide ? 16 : 12)}
    </View>
  </View>;

  if (w.style === 'swiss') return <View style={[styles.fill, { flexDirection: 'row', gap: 12 * scale }]}>
    <View style={{ borderRightWidth: 1, borderColor: w.foreground, paddingRight: 10 * scale, justifyContent: 'space-between' }}>
      {text(String(date.getMonth() + 1).padStart(2, '0'), 19, true)}
      {text(String(date.getFullYear()).split('').join('\n'), 10)}
    </View>
    <View style={styles.fill}>
      <View style={[styles.row, { alignItems: 'flex-start' }]}>{text(weekday, wide ? 15 : 11, true)}<View style={{ width: 17 * scale, height: 17 * scale, borderRadius: 20, backgroundColor: w.accent }} /></View>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: wide ? 'center' : 'flex-start' }}>{text(day, wide ? 85 : 69, true)}</View>
    </View>
  </View>;

  return null;
}

const styles = StyleSheet.create({
  fill: { flex: 1 }, row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  center: { alignItems: 'center' }, digits: { flex: 1, flexDirection: 'row', marginVertical: 12 },
  digit: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  binding: { position: 'absolute', top: -5, borderRadius: 3 },
  seam: { position: 'absolute', left: 0, right: 0, top: '50%', height: 1, opacity: 0.7 },
  hills: { position: 'absolute', bottom: 0, right: 0 },
  valleyDate: { flex: 1, justifyContent: 'center', alignItems: 'flex-start' },
  flipSidebar: { width: 128, justifyContent: 'center', gap: 9 },
});
