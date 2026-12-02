import { useId } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { DesignBookmark } from '@/features/widgets/components/DesignBookmark';
import { WidgetThumbnail } from '@/features/widgets/components/WidgetThumbnail';
import { WidgetTemplate } from '@/features/widgets/types';
import { Txt } from '@/shared/ui';
import { colors, space, type } from '@/shared/theme';
import { useAppColors } from '@/state/AppContext';

export function DesignCard({ template, width, saved, onPress, onSave }: {
  template: WidgetTemplate; width: number; saved: boolean; onPress: () => void; onSave: () => void;
}) {
  const palette = useAppColors();
  const gradientId = `glow${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const glow = template.id === 'lila' ? '#B399D1' : template.id === 'gece' ? '#8DABBF' : null;
  return <View style={{ width }}>
    <Pressable accessibilityRole="button"
    accessibilityLabel={`${template.name}, ${template.category}, ${template.premium ? 'Premium' : 'Ücretsiz'}`}
    onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.65 : 1 })}>
    <View style={styles.preview}>
      {glow && <Svg pointerEvents="none" width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs><RadialGradient id={gradientId} cx="50%" cy="55%" rx="65%" ry="65%">
          <Stop offset="0" stopColor={glow} stopOpacity={0.5} />
          <Stop offset="0.8" stopColor={glow} stopOpacity={0.2} />
          <Stop offset="1" stopColor={glow} stopOpacity={0} />
        </RadialGradient></Defs>
        <Rect width="100%" height="100%" fill={`url(#${gradientId})`} />
      </Svg>}
      <WidgetThumbnail template={template} width={width - 16} />
    </View>
      <View style={styles.details}>
        <Txt style={styles.title}>{template.name}</Txt>
        <View style={styles.metadata}>
          <Txt style={styles.category}>{template.category}</Txt>
          <Txt style={[styles.badge, template.premium ? styles.premium : { color: palette.primary, backgroundColor: palette.soft }]}>{template.premium ? 'Premium' : 'Ücretsiz'}</Txt>
        </View>
      </View>
    </Pressable>
    <View style={styles.bookmark}><DesignBookmark name={template.name} saved={saved} onPress={onSave} /></View>
  </View>;
}

const styles = StyleSheet.create({
  preview: { padding: space.sm, alignItems: 'center' },
  details: { marginTop: space.sm, paddingRight: 50, minHeight: 44 },
  bookmark: { position: 'absolute', right: 0, bottom: 0 },
  title: { fontFamily: type.medium, fontSize: 15, lineHeight: 22 },
  metadata: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginTop: 6 },
  category: { fontSize: 12, color: '#62695E' },
  badge: { fontSize: 11, lineHeight: 20, paddingHorizontal: 7, borderRadius: 6 },
  premium: { color: '#765332', backgroundColor: colors.peach },
});
