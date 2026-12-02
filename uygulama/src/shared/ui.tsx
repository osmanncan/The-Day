import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextProps, View, ViewStyle, StyleProp } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, ArrowUpRight, LucideIcon } from 'lucide-react-native';
import { router } from 'expo-router';
import { colors, type } from '@/shared/theme';
import { useAppColors } from '@/state/AppContext';
import { FormScrollView } from '@/shared/keyboard';

export function Txt({ style, ...props }: TextProps) {
  const palette = useAppColors();
  return <Text {...props} style={[s.text, { color: palette.ink }, style]} />;
}
export function Screen({ children, scroll = true, keyboardAware = false, scrollEnabled = true }: {
  children: React.ReactNode; scroll?: boolean; keyboardAware?: boolean; scrollEnabled?: boolean;
}) {
  const { background: backgroundColor } = useAppColors();
  const Scroll = keyboardAware ? FormScrollView : ScrollView;
  return <SafeAreaView edges={['top', 'left', 'right']} style={[s.screen, { backgroundColor }]}>
    {scroll ? <Scroll scrollEnabled={scrollEnabled} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false}>{children}</Scroll> : children}
  </SafeAreaView>;
}
export function IconButton({ icon: Icon, label, onPress, filled = false }: { icon: LucideIcon; label: string; onPress: () => void; filled?: boolean }) {
  const colors = useAppColors();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [s.iconButton, { borderColor: colors.line }, filled && { backgroundColor: colors.primary }, pressed && { opacity: 0.6 }]}><Icon size={21} strokeWidth={2.2} color={filled ? '#fff' : colors.ink} /></Pressable>;
}
export function Header({ title, subtitle, right, back = false }: { title: string; subtitle?: string; right?: React.ReactNode; back?: boolean }) {
  return <View style={[s.row, { marginBottom: 26, gap: 12 }]}>{back && <IconButton icon={ArrowLeft} label="Geri" onPress={() => router.canGoBack() ? router.back() : router.replace('/')} />}<View style={{ flex: 1 }}>{subtitle && <Txt style={s.eyebrow}>{subtitle}</Txt>}<Txt accessibilityRole="header" style={s.title}>{title}</Txt></View>{right}</View>;
}
export function Button({ title, onPress, secondary, icon: Icon = ArrowUpRight, disabled }: { title: string; onPress: () => void; secondary?: boolean; icon?: LucideIcon; disabled?: boolean }) {
  const colors = useAppColors();
  const foreground = secondary ? colors.primary : '#fff';
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [s.button, { backgroundColor: secondary ? colors.soft : colors.primary, opacity: disabled ? 0.4 : pressed ? 0.7 : 1 }]}>
    <Txt style={{ fontFamily: type.bold, color: foreground }}>{title}</Txt><Icon size={19} color={foreground} />
  </Pressable>;
}
export function Chip({ title, active, onPress }: { title: string; active?: boolean; onPress: () => void }) {
  const colors = useAppColors();
  return <Pressable accessibilityRole="button" accessibilityState={{ selected: !!active }} onPress={onPress} style={[s.chip, { borderColor: active ? colors.primary : colors.line }, active && { backgroundColor: colors.primary }]}><Txt style={{ color: active ? '#fff' : colors.muted, fontSize: 12, fontFamily: type.medium }}>{title}</Txt></Pressable>;
}
export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const colors = useAppColors();
  return <View style={[s.card, { backgroundColor: colors.surface, borderColor: colors.line }, style]}>{children}</View>;
}
export const s = StyleSheet.create({
  screen: { flex: 1 }, content: { padding: 24, paddingBottom: 36, width: '100%', maxWidth: 700, alignSelf: 'center' },
  text: { color: colors.ink, fontFamily: type.regular, fontSize: 14, lineHeight: 21 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: type.editorial, fontSize: 31, lineHeight: 40, letterSpacing: -1 },
  eyebrow: { fontSize: 10, letterSpacing: 2, color: colors.muted, fontFamily: type.bold, marginBottom: 5 },
  muted: { color: colors.muted, fontSize: 12, lineHeight: 19 },
  sectionTitle: { fontFamily: type.bold, fontSize: 17, lineHeight: 24 },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22, borderWidth: 1, borderColor: colors.line },
  button: { backgroundColor: colors.primary, borderRadius: 16, minHeight: 54, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  chip: { borderRadius: 24, borderWidth: 1, borderColor: colors.line, minHeight: 40, paddingHorizontal: 17, justifyContent: 'center' },
  card: { backgroundColor: colors.surface, padding: 18, borderRadius: 20, borderWidth: 1, borderColor: colors.line },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: 20 },
});
