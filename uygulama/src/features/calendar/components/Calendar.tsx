import { Pressable, StyleSheet, View } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { type AppColors, space, type } from '@/shared/theme';
import { dateKey, monthDays, monthLabel, occursOn } from '@/features/calendar/utils/date';
import { useAppColors } from '@/state/AppContext';
import { Txt } from '@/shared/ui';
import type { CalendarEvent } from '@/features/calendar/types';

type Props = {
  month: Date;
  selected: string;
  events: readonly CalendarEvent[];
  onSelect: (key: string) => void;
  onMonth: (date: Date) => void;
  compact?: boolean;
};

export function Calendar({ month, selected, events, onSelect, onMonth, compact = false }: Props) {
  const colors = useAppColors();
  const styles = createStyles(colors);
  const weekdays = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  const todayKey = dateKey(new Date());

  return (
    <View>
      <View style={[styles.header, compact && styles.compactHeader]}>
        <View style={styles.monthLabel}>
          <Txt accessibilityRole="header" style={styles.month}>{monthLabel(month)}</Txt>
          <Txt style={styles.year}>{month.getFullYear()}</Txt>
        </View>
        <View style={styles.controls}>
          {([-1, 1] as const).map(direction => {
            const Icon = direction === -1 ? ChevronLeft : ChevronRight;
            return (
              <Pressable key={direction} accessibilityRole="button"
                accessibilityLabel={direction === -1 ? 'Önceki ay' : 'Sonraki ay'}
                onPress={() => onMonth(new Date(month.getFullYear(), month.getMonth() + direction, 1))}
                style={({ pressed }) => [styles.monthButton, pressed && styles.pressed]}>
                <Icon size={23} strokeWidth={2.3} color={colors.ink} />
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.grid}>
        {weekdays.map(day => (
          <View key={day} style={styles.weekday}>
            <Txt style={styles.weekdayText}>{day}</Txt>
          </View>
        ))}
        {monthDays(month).map((date, index) => {
          if (!date) return <View key={`empty-${index}`} style={[styles.cell, compact && styles.compactCell]} />;
          const key = dateKey(date);
          const active = key === selected;
          const today = key === todayKey;
          const daily = events.filter(event => occursOn(event, key));
          return (
            <Pressable key={key} accessibilityRole="button"
              accessibilityLabel={`${date.toLocaleDateString('tr-TR', { dateStyle: 'full' })}${today ? ', bugün' : ''}${compact ? '' : `, ${daily.length} etkinlik`}`}
              accessibilityState={{ selected: active }} onPress={() => onSelect(key)}
              style={({ pressed }) => [styles.cell, compact && styles.compactCell, pressed && styles.pressed]}>
              <View style={[styles.day, compact && styles.compactDay, today && styles.today, active && styles.selected]}>
                <Txt style={[styles.dayText, today && styles.todayText, active && styles.selectedText]}>{date.getDate()}</Txt>
                {daily.length > 0 && <View style={styles.dots}>
                  {daily.slice(0, 3).map(event => (
                    <View key={event.id} style={[styles.dot, { backgroundColor: active ? colors.soft : event.color }]} />
                  ))}
                </View>}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm, marginBottom: space.lg },
  compactHeader: { marginBottom: space.sm },
  monthLabel: { flex: 1, flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: space.sm },
  month: { fontSize: 26, lineHeight: 36, fontFamily: type.editorial, textTransform: 'capitalize' },
  year: { color: '#62695E', fontSize: 16 },
  controls: { flexDirection: 'row', gap: space.sm },
  monthButton: { width: 44, height: 44, borderRadius: 15, backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  weekday: { width: '14.2857%', alignItems: 'center', paddingBottom: space.sm },
  weekdayText: { fontSize: 12, fontFamily: type.medium, color: '#62695E' },
  cell: { width: '14.2857%', minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  compactCell: { minHeight: 44 },
  day: { width: '90%', maxWidth: 46, minHeight: 44, paddingVertical: 9, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  compactDay: { minHeight: 38, paddingVertical: 4, borderRadius: 12 },
  today: { borderWidth: 1, borderColor: colors.primary, backgroundColor: colors.soft },
  selected: { backgroundColor: colors.primary, borderWidth: 0 },
  dayText: { fontSize: 15, lineHeight: 24 },
  todayText: { color: colors.primary, fontFamily: type.bold },
  selectedText: { color: '#FFFFFF', fontFamily: type.bold },
  dots: { position: 'absolute', bottom: 4, flexDirection: 'row', gap: 3 },
  dot: { width: 4, height: 4, borderRadius: 2 },
});
