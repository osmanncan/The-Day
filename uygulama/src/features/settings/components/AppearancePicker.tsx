import { Check } from 'lucide-react-native';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { colors as creamColors, space, type, whiteColors } from '@/shared/theme';
import { Txt } from '@/shared/ui';
import { useApp, useAppColors } from '@/state/AppContext';

export function AppearancePicker() {
  const { preferences, setPreferences, designPalette } = useApp();
  const colors = useAppColors();
  const { fontScale, width } = useWindowDimensions();
  const stacked = fontScale > 1.3 || width < 335;
  const options = [
    { title: 'Tasarım', palette: designPalette },
    { title: 'Krem', palette: creamColors },
    { title: 'Beyaz', palette: whiteColors },
  ] as const;

  return <View accessibilityRole="radiogroup" accessibilityLabel="Uygulama görünümü" style={[styles.options, stacked && styles.stacked]}>
    {options.map(({ title, palette }) => {
      const selected = preferences.appearance === title;
      return <Pressable key={title} accessibilityRole="radio" accessibilityState={{ checked: selected }} onPress={() => setPreferences({ appearance: title })}
        style={({ pressed }) => [styles.option, stacked && styles.full, {
          borderColor: selected ? colors.primary : colors.line,
          backgroundColor: selected ? colors.soft : colors.surface,
          opacity: pressed ? 0.7 : 1,
        }]}>
        <View style={[styles.preview, { backgroundColor: palette.background, borderColor: palette.line }]}>
          <View style={[styles.previewCard, { backgroundColor: palette.surface, borderColor: palette.line }]}>
            <View style={[styles.previewLine, { backgroundColor: palette.ink }]} />
            <View style={[styles.previewAccent, { backgroundColor: palette.primary }]} />
          </View>
          {selected && <View style={[styles.check, { backgroundColor: colors.primary }]}>
            <Check size={12} strokeWidth={2.8} color="#FFFFFF" />
          </View>}
        </View>
        <Txt style={styles.label}>{title}</Txt>
      </Pressable>;
    })}
  </View>;
}

const styles = StyleSheet.create({
  options: { flexDirection: 'row', gap: space.sm },
  stacked: { flexDirection: 'column' },
  option: { flex: 1, minWidth: 0, borderRadius: 14, borderWidth: 1, padding: 6, gap: 6 },
  full: { flex: 0 },
  preview: { height: 46, borderRadius: 9, borderWidth: 1, justifyContent: 'center', paddingHorizontal: 8 },
  previewCard: { width: '72%', borderRadius: 5, padding: 5, gap: 4, borderWidth: 1 },
  previewLine: { height: 2, width: '65%', borderRadius: 2 },
  previewAccent: { height: 5, width: '44%', borderRadius: 3 },
  check: { position: 'absolute', right: 3, top: 3, width: 17, height: 17, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: type.bold, fontSize: 13, textAlign: 'center' },
});
