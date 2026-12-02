import { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ChevronRight, LucideIcon } from 'lucide-react-native';
import { Card, Txt } from '@/shared/ui';
import { colors, space, type } from '@/shared/theme';
import { useAppColors } from '@/state/AppContext';

export function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return <View style={styles.section}><Txt accessibilityRole="header" style={styles.heading}>{title}</Txt><Card style={styles.card}>{children}</Card></View>;
}

export function SettingsRow({ icon: Icon, title, description, value, onPress, trailing, disabled = false }: {
  icon: LucideIcon; title: string; description?: string; value?: string; onPress?: () => void; trailing?: ReactNode; disabled?: boolean;
}) {
  const colors = useAppColors();
  const content = <><View style={[styles.icon, { backgroundColor: colors.soft }]}><Icon size={21} strokeWidth={2} color={colors.primary} /></View>
    <View style={styles.text}><Txt style={styles.title}>{title}</Txt>{description && <Txt style={[settingsStyles.description, { color: colors.muted }]}>{description}</Txt>}{value && <Txt style={[styles.value, { color: colors.primary }]}>{value}</Txt>}</View>
    {trailing}
    {onPress && <ChevronRight size={22} strokeWidth={2.3} color={colors.primary} />}</>;
  return onPress ? <Pressable accessibilityRole="button" accessibilityLabel={[title, value, description].filter(Boolean).join('. ')}
    accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.row, (pressed || disabled) && { opacity: 0.65 }]}>{content}</Pressable> : <View style={styles.row}>{content}</View>;
}

export function SettingsDivider() {
  const { line } = useAppColors();
  return <View style={[settingsStyles.divider, { backgroundColor: line }]} />;
}

export function SettingsChoice({ title, selected, onPress }: { title: string; selected: boolean; onPress: () => void }) {
  const colors = useAppColors();
  return <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress}
    style={[styles.choice, { borderColor: selected ? colors.primary : colors.line, backgroundColor: selected ? colors.primary : 'transparent' }]}>
    <Txt style={[styles.choiceText, { color: selected ? '#FFFFFF' : colors.primary }]}>{title}</Txt>
  </Pressable>;
}

export const settingsStyles = StyleSheet.create({
  description: { color: '#62695E', fontSize: 13, lineHeight: 21 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.md },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: space.lg },
});
const styles = StyleSheet.create({
  section: { marginBottom: space.xl }, heading: { fontFamily: type.bold, fontSize: 17, marginBottom: space.md },
  card: { padding: space.lg }, row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 52 },
  icon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, minWidth: 0 }, title: { fontSize: 15, fontFamily: type.medium, lineHeight: 23 },
  value: { fontSize: 12, fontFamily: type.bold, marginTop: 4 },
  choice: { borderWidth: 1, minHeight: 44, paddingHorizontal: space.lg, paddingVertical: 10, borderRadius: 13, justifyContent: 'center' },
  choiceText: { fontSize: 14, fontFamily: type.medium },
});
