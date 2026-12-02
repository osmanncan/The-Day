import { Pressable, StyleSheet, View } from 'react-native';
import { ChevronDown, type LucideIcon } from 'lucide-react-native';
import { Chip, Txt } from '@/shared/ui';
import { useAppColors } from '@/state/AppContext';
import { space, type } from '@/shared/theme';

export function EventOptions<T extends string>({ title, icon: Icon, value, options, expanded, onToggle, onSelect }: {
  title: string; icon: LucideIcon; value: T; options: readonly T[]; expanded: boolean;
  onToggle: () => void; onSelect: (value: T) => void;
}) {
  const colors = useAppColors();
  return <View>
    <Pressable accessibilityRole="button" accessibilityLabel={`${title}: ${value}`}
      accessibilityState={{ expanded }} onPress={onToggle} style={styles.row}>
      <Icon size={20} strokeWidth={2} color={colors.primary} />
      <View style={styles.label}>
        <Txt style={styles.title}>{title}</Txt>
        <Txt style={{ color: colors.muted, fontSize: 13 }}>{value}</Txt>
      </View>
      <ChevronDown size={21} strokeWidth={2.3} color={colors.primary}
        style={expanded && { transform: [{ rotate: '180deg' }] }} />
    </Pressable>
    {expanded && <View style={styles.options}>
      {options.map(option => <Chip key={option} title={option} active={option === value} onPress={() => onSelect(option)} />)}
    </View>}
  </View>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 48 },
  label: { flex: 1, minWidth: 0 },
  title: { fontFamily: type.bold },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.md },
});
