import { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Check } from 'lucide-react-native';
import { Button, Chip, Header, Screen, Txt, s } from '@/shared/ui';
import { SizedWidgetPreview } from '@/features/widgets/components/SizedWidgetPreview';
import { PhonePreview } from '@/features/widgets/components/PhonePreview';
import { showsEvents } from '@/features/widgets/components/ReferenceLayouts';
import { widgets } from '@/features/widgets/data/templates';
import { resolveWidgetSize, type WidgetSize, type WidgetTemplate } from '@/features/widgets/types';
import { DesignBookmark } from '@/features/widgets/components/DesignBookmark';
import { useApp, useAppColors } from '@/state/AppContext';
import { type AppColors, space, type } from '@/shared/theme';
import { usePremium } from '@/features/premium/PremiumContext';

export default function DesignScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const template = widgets.find(item => item.id === id);
  return template ? <DesignDetails key={template.id} template={template} /> : (
    <Screen><Header title="Tasarım bulunamadı" back />
      <Button title="Koleksiyona dön" onPress={() => router.replace('/explore')} />
    </Screen>
  );
}

function DesignDetails({ template }: { template: WidgetTemplate }) {
  const colors = useAppColors();
  const styles = createStyles(colors);
  const { active, activateWidget, events, saved, toggleSavedWidget, widgetSizes } = useApp();
  const savedSize = resolveWidgetSize(template, widgetSizes?.[template.id]);
  const [size, setSize] = useState<WidgetSize>(savedSize);
  const { width } = useWindowDimensions();
  const contentWidth = Math.min(width, 700) - 48;
  const previewWidth = Math.min(contentWidth - 32, size === 'Küçük' ? 216 : 360);
  const date = new Date();
  const isActive = active === template.id;
  const { canUsePremium } = usePremium();
  const locked = template.premium && !canUsePremium;

  const apply = () => {
    if (!locked && isActive && size === savedSize) {
      router.replace('/widgets');
      return;
    }
    if (!activateWidget(template.id, size)) {
      router.push('/premium');
      return;
    }
    router.replace({ pathname: '/widgets', params: { applied: template.id } });
  };

  return <Screen>
    <Header title={template.name} subtitle={`${template.category.toLocaleUpperCase('tr-TR')} KOLEKSİYONU`} back
      right={<DesignBookmark name={template.name} saved={saved.includes(template.id)} onPress={() => toggleSavedWidget(template.id)} />} />
    <View style={styles.sizes}>
      {template.sizes.map(value => <Chip key={value} title={value} active={size === value} onPress={() => setSize(value)} />)}
    </View>
    <View style={styles.stage}>
      <SizedWidgetPreview template={template} size={size} width={previewWidth} date={date} events={locked ? undefined : events} />
    </View>
    <View style={styles.description}>
      <Txt style={[styles.badge, template.premium && styles.premium]}>{template.premium ? 'Premium' : 'Ücretsiz'}</Txt>
      <Txt style={styles.copy}>{template.description}</Txt>
      {showsEvents(template.style) && <Txt style={styles.copy}>{locked ? 'Önizleme örnek etkinlikleri gösteriyor.' : 'Önizlemede bu cihazdaki takvim etkinliklerin gösterilir.'}</Txt>}
    </View>
    <Button title={locked ? 'Premium planlarına bak' : isActive && size === savedSize ? 'Aktif tasarım · Widget’larım' : 'Bu Tasarımı Kullan'} icon={Check} onPress={apply} />
    <Txt style={styles.note}>{locked ? 'Bu tasarımı kullanmak için Premium gerekir.' : 'Seçimin Widget’larım’a kaydedilir.'}</Txt>

    <Txt accessibilityRole="header" style={[s.sectionTitle, styles.phoneHeading]}>Ana ekran önizlemesi</Txt>
    <View style={styles.stage}>
      <PhonePreview template={template} size={size} width={Math.min(contentWidth - 48, 210)} date={date} events={locked ? undefined : events} />
      <Txt style={styles.caption}>{size} widget · Temsili yerleşim</Txt>
    </View>
  </Screen>;
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  stage: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.soft, padding: space.lg, borderRadius: 24 },
  sizes: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.sm, marginBottom: space.md },
  description: { alignItems: 'flex-start', gap: space.sm, marginVertical: space.xl },
  badge: { backgroundColor: colors.soft, color: colors.primary, fontFamily: type.bold, fontSize: 12, borderRadius: 7, paddingHorizontal: space.sm, paddingVertical: 2 },
  premium: { backgroundColor: colors.peach, color: '#765332' },
  copy: { color: '#535B50', lineHeight: 23 },
  note: { color: '#62695E', fontSize: 13, marginTop: space.sm },
  phoneHeading: { marginTop: space.xxl, marginBottom: space.md },
  caption: { color: '#62695E', fontSize: 13, textAlign: 'center', marginTop: space.md },
});
