import { Pressable, StyleSheet } from 'react-native';
import { Bookmark } from 'lucide-react-native';
import { useAppColors } from '@/state/AppContext';

export function DesignBookmark({ name, saved, onPress }: { name: string; saved: boolean; onPress: () => void }) {
  const colors = useAppColors();
  return <Pressable accessibilityRole="button" accessibilityState={{ selected: saved }}
    accessibilityLabel={saved ? `${name} kaydını kaldır` : `${name} tasarımını kaydet`}
    onPress={onPress} style={({ pressed }) => [styles.button, {
      backgroundColor: saved ? colors.soft : colors.surface, borderColor: colors.line, opacity: pressed ? 0.65 : 1,
    }]}>
    <Bookmark size={20} strokeWidth={2} color={colors.primary} fill={saved ? colors.primary : 'none'} />
  </Pressable>;
}

const styles = StyleSheet.create({
  button: { width: 44, height: 44, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
