import { useAppColors } from '@/state/AppContext';
import { Pressable, StyleSheet, View } from 'react-native';
import { Check, ChevronRight } from 'lucide-react-native';
import { WidgetThumbnail } from '@/features/widgets/components/WidgetThumbnail';
import { CalendarEvent } from '@/features/calendar/types';
import { WidgetTemplate } from '@/features/widgets/types';
import { Txt } from '@/shared/ui';
import { type AppColors, space, type } from '@/shared/theme';

type Props = {
  events: readonly CalendarEvent[];
  template: WidgetTemplate;
  active: boolean;
  locked: boolean;
  stacked: boolean;
  onOpen: () => void;
  onActivate: () => void;
};

export function SavedWidgetCard({ template, active, locked, stacked, onOpen, onActivate, events }: Props) {
  const colors = useAppColors();
  const styles = createStyles(colors);
  return (
    <View style={[styles.card, active && styles.activeCard, stacked && styles.stacked]}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${template.name} detayları`}
        onPress={onOpen} style={({ pressed }) => [styles.preview, pressed && styles.pressed]}>
        <WidgetThumbnail template={template} width={stacked ? 130 : 104} events={locked ? undefined : events} />
      </Pressable>
      <View style={[styles.content, stacked && styles.stackedContent]}>
        <Pressable accessibilityRole="button" accessibilityLabel={`${template.name} tasarımını incele`}
          onPress={onOpen} style={({ pressed }) => [styles.titleButton, pressed && styles.pressed]}>
          <Txt style={styles.title}>{template.name}</Txt>
          <ChevronRight size={19} strokeWidth={2.2} color={colors.primary} />
        </Pressable>
        <View style={styles.metadata}>
          <Txt style={styles.category}>{template.category}</Txt>
          <Txt style={[styles.badge, template.premium && styles.premium]}>{template.premium ? 'Premium' : 'Ücretsiz'}</Txt>
        </View>
        {active ? (
          <View style={styles.activeLabel}>
            <Check size={18} strokeWidth={2.4} color={colors.primary} />
            <Txt style={styles.actionText}>Aktif tasarım</Txt>
          </View>
        ) : (
          <Pressable accessibilityRole="button" accessibilityLabel={locked ? `${template.name} için Premium planlarına bak` : `${template.name} tasarımına geç`}
            onPress={onActivate} style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
            <Txt style={styles.actionText}>{locked ? 'Premium planlarına bak' : 'Bu tasarıma geç'}</Txt>
            <ChevronRight size={18} strokeWidth={2.2} color={colors.primary} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 20,
    flexDirection: 'row', alignItems: 'center', gap: space.lg, padding: space.md, marginBottom: space.md },
  activeCard: { borderColor: colors.primary, backgroundColor: colors.soft },
  stacked: { flexDirection: 'column', padding: space.lg },
  preview: { alignSelf: 'center' },
  content: { flex: 1, minWidth: 0 },
  stackedContent: { width: '100%', flex: 0 },
  titleButton: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 },
  title: { flex: 1, fontSize: 15, lineHeight: 22, fontFamily: type.bold },
  metadata: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  category: { fontSize: 12, color: '#62695E' },
  badge: { fontSize: 11, color: colors.primary, backgroundColor: colors.soft, paddingHorizontal: 7, borderRadius: 6 },
  premium: { backgroundColor: colors.peach, color: '#765332' },
  activeLabel: { flexDirection: 'row', gap: 6, alignItems: 'center', minHeight: 44, marginTop: 6 },
  action: { flexDirection: 'row', gap: 4, alignItems: 'center', justifyContent: 'space-between',
    minHeight: 44, backgroundColor: colors.soft, paddingHorizontal: 10, borderRadius: 12, marginTop: 8 },
  actionText: { fontSize: 12, fontFamily: type.bold, color: colors.primary, flexShrink: 1 },
  pressed: { opacity: 0.65 },
});
