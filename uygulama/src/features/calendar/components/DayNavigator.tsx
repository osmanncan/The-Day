import { Pressable, StyleSheet, View } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Card, IconButton, Txt } from '@/shared/ui';
import { fromKey, shiftDay, weekDays } from '@/features/calendar/utils/date';
import { useAppColors } from '@/state/AppContext';
import { space, type } from '@/shared/theme';

export function DayNavigator({ selected, onSelect, weekly = false }: {
  selected: string; onSelect: (date: string) => void; weekly?: boolean;
}) {
  const colors = useAppColors();
  const date = fromKey(selected);
  const days = weekDays(selected);
  const label = (value: Date) => value.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });

  return <Card style={styles.card}>
    <View style={styles.heading}>
      <IconButton icon={ChevronLeft} label={weekly ? 'Önceki hafta' : 'Önceki gün'}
        onPress={() => onSelect(shiftDay(selected, weekly ? -7 : -1))} />
      <Txt style={styles.date}>{weekly
        ? `${label(fromKey(days[0]))} – ${label(fromKey(days[6]))}`
        : date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}</Txt>
      <IconButton icon={ChevronRight} label={weekly ? 'Sonraki hafta' : 'Sonraki gün'}
        onPress={() => onSelect(shiftDay(selected, weekly ? 7 : 1))} />
    </View>
    <View style={styles.week}>
      {days.map(key => {
        const item = fromKey(key);
        const isSelected = selected === key;
        return <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: isSelected }}
          accessibilityLabel={item.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' })}
          onPress={() => onSelect(key)} style={[styles.day, { backgroundColor: isSelected ? colors.primary : colors.soft }]}>
          <Txt style={{ fontSize: 10, color: isSelected ? '#fff' : colors.ink }}>{item.toLocaleDateString('tr-TR', { weekday: 'short' }).slice(0, 2)}</Txt>
          <Txt style={{ fontFamily: type.bold, color: isSelected ? '#fff' : colors.ink }}>{item.getDate()}</Txt>
        </Pressable>;
      })}
    </View>
  </Card>;
}
const styles = StyleSheet.create({
  card: { gap: space.md, paddingHorizontal: space.md },
  heading: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  date: { flex: 1, textAlign: 'center', fontFamily: type.bold },
  week: { flexDirection: 'row', gap: space.xs },
  day: { flex: 1, minHeight: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
