import { useApp, useAppColors } from '@/state/AppContext';
import { useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { ArrowUpRight, Crown, Sparkles } from 'lucide-react-native';
import { Card, Chip, Header, Screen, Txt, s } from '@/shared/ui';
import { SettingsRow } from '@/features/settings/components/SettingsUI';
import { WidgetThumbnail } from '@/features/widgets/components/WidgetThumbnail';
import { DesignCard } from '@/features/widgets/components/DesignCard';
import { widgets } from '@/features/widgets/data/templates';
import { useEditorialChoice } from '@/features/widgets/hooks/useEditorialChoice';
import { Category } from '@/features/widgets/types';
import { type AppColors, space, type } from '@/shared/theme';

const filters: ('Tümü' | Category)[] = ['Tümü', 'Minimal', 'Pastel', 'Dark', 'Retro', 'Nature', 'Editorial', 'Monochrome'];
const accessFilters = ['Tüm tasarımlar', 'Ücretsiz', 'Premium'] as const;

export default function ExploreScreen() {
  const colors = useAppColors();
  const { saved, toggleSavedWidget } = useApp();
  const savedIds = new Set(saved);
  const styles = createStyles(colors);
  const featured = useEditorialChoice();
  const [filter, setFilter] = useState<(typeof filters)[number]>('Tümü');
  const [accessFilter, setAccessFilter] = useState<(typeof accessFilters)[number]>('Tüm tasarımlar');
  const { width, fontScale } = useWindowDimensions();
  const singleColumn = width < 360 || fontScale > 1.3;
  const contentWidth = Math.min(width, 700) - 48;
  const cardWidth = singleColumn ? contentWidth : (contentWidth - space.lg) / 2;
  const filtered = widgets.filter(template => (filter === 'Tümü' || template.category === filter) &&
    (accessFilter === 'Tüm tasarımlar' || template.premium === (accessFilter === 'Premium')));
  const open = (id: string) => router.push({ pathname: '/design/[id]', params: { id } });

  const header = <>
    <Header title="Küçük bir değişiklik." subtitle="TASARIM KOLEKSİYONU" />
    <Txt style={styles.intro}>Her güne, sana benzeyen bir pencere.</Txt>

    {featured && <Pressable accessibilityRole="button" accessibilityLabel={`Editörün seçimi: ${featured.name}`}
      onPress={() => open(featured.id)} style={({ pressed }) => [styles.featured, singleColumn && styles.featuredStack, pressed && styles.pressed]}>
      <View style={styles.featuredText}>
        <View style={styles.eyebrowRow}><Sparkles size={15} color={colors.primary} /><Txt style={styles.eyebrow}>EDİTÖRÜN SEÇİMİ</Txt></View>
        <Txt style={styles.featuredTitle}>{featured.name}</Txt>
        <View style={styles.featuredLink}><Txt style={styles.linkText}>Tasarımı incele</Txt><ArrowUpRight size={20} strokeWidth={2.2} color={colors.primary} /></View>
      </View>
      <View pointerEvents="none" style={styles.featuredPreview}><WidgetThumbnail template={featured} width={singleColumn ? 156 : Math.min(contentWidth * 0.4, 180)} /></View>
    </Pressable>}

    <Card style={styles.premium}>
      <SettingsRow icon={Crown} title="Premium’u keşfet" description="Özel tasarımlar ve takvim başlığına kendi fotoğrafını ekleme."
        onPress={() => router.push('/premium')} />
    </Card>

    <View style={styles.accessFilters}>
      {accessFilters.map(option => <Chip key={option} title={option} active={accessFilter === option}
        onPress={() => setAccessFilter(option)} />)}
    </View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
      {filters.map(category => <Pressable key={category} accessibilityRole="button" accessibilityLabel={`${category} filtresi`}
        accessibilityState={{ selected: filter === category }} onPress={() => setFilter(category)}
        style={[styles.filter, filter === category && styles.selectedFilter]}>
        <Txt style={[styles.filterText, filter === category && styles.selectedFilterText]}>{category}</Txt>
      </Pressable>)}
    </ScrollView>
    <View style={styles.collectionHeading}>
      <Txt accessibilityRole="header" style={styles.sectionTitle}>{filter === 'Tümü' ? 'Senin için seçtiklerimiz' : `${filter} koleksiyonu`}</Txt>
      <Txt accessibilityLiveRegion="polite" style={styles.count}>{filtered.length} tasarım</Txt>
    </View>
  </>;

  return <Screen scroll={false}>
    <FlatList key={singleColumn ? 'single' : 'double'} numColumns={singleColumn ? 1 : 2}
      data={filtered} extraData={saved} keyExtractor={template => template.id} contentContainerStyle={s.content}
      ListHeaderComponent={header}
      ListFooterComponent={<Txt style={styles.footer}>Özenle tasarlandı. Senin günlerin için.</Txt>}
      renderItem={({ item }) => <View style={styles.cardItem}>
        <DesignCard template={item} width={cardWidth} saved={savedIds.has(item.id)} onPress={() => open(item.id)}
          onSave={() => toggleSavedWidget(item.id)} />
      </View>}
      columnWrapperStyle={singleColumn ? undefined : styles.columns}
      initialNumToRender={8} windowSize={7} showsVerticalScrollIndicator={false} />
  </Screen>;
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  intro: { color: colors.muted, marginTop: -12, marginBottom: space.xl, fontSize: 14 },
  featured: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.soft, padding: space.lg, borderRadius: 24, marginBottom: space.xl, overflow: 'hidden' },
  featuredStack: { flexDirection: 'column', alignItems: 'stretch', gap: space.xl },
  featuredText: { flex: 1 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  eyebrow: { flexShrink: 1, fontSize: 10, lineHeight: 16, letterSpacing: 1, color: colors.primary, fontFamily: type.bold },
  featuredTitle: { fontFamily: type.editorial, fontSize: 27, lineHeight: 35, marginTop: space.md },
  featuredLink: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: space.md, minHeight: 44 },
  linkText: { fontSize: 13, fontFamily: type.medium, color: colors.primary },
  featuredPreview: { alignSelf: 'center', transform: [{ rotate: '6deg' }] },
  premium: { marginBottom: space.xl, padding: space.md },
  accessFilters: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.md },
  filters: { gap: space.sm, paddingBottom: space.xl },
  filter: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 17, borderRadius: 24, borderWidth: 1, borderColor: colors.line },
  selectedFilter: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { color: colors.muted, fontSize: 13, fontFamily: type.medium },
  selectedFilterText: { color: colors.surface },
  collectionHeading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: space.sm, marginBottom: space.md },
  sectionTitle: { fontFamily: type.bold, fontSize: 17, lineHeight: 25 },
  count: { color: colors.muted, fontSize: 12 },
  columns: { columnGap: space.lg },
  cardItem: { marginBottom: space.xl },
  footer: { color: colors.muted, fontSize: 12, textAlign: 'center', marginTop: space.sm },
  pressed: { opacity: 0.7 },
});
