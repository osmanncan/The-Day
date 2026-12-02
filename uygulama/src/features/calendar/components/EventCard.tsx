import { useApp, useAppColors } from '@/state/AppContext';
import { Pressable, StyleSheet, View } from 'react-native';
import { Check, ChevronRight, Clock3, Repeat2, RotateCcw } from 'lucide-react-native';
import type { CalendarEvent } from '@/features/calendar/types';
import { isEventCompleted, occursOn } from '@/features/calendar/utils/date';
import { Txt } from '@/shared/ui';
import { type AppColors, space, type } from '@/shared/theme';

export function EventCard({ event, day, onPress }: { event: CalendarEvent; day?: string; onPress?: () => void }) {
  const colors = useAppColors();
  const { toggleEventCompletion } = useApp();
  const styles = createStyles(colors);
  const occurrence = day ?? event.date;
  const completed = isEventCompleted(event, occurrence);
  const CompletionIcon = completed ? RotateCcw : Check;
  const [startHour, startMinute] = event.start.split(':').map(Number);
  const [endHour, endMinute] = event.end.split(':').map(Number);
  const minutes = (endHour - startHour) * 60 + endMinute - startMinute;
  const duration = minutes >= 60
    ? `${Math.floor(minutes / 60)} sa${minutes % 60 ? ` ${minutes % 60} dk` : ''}`
    : `${minutes} dk`;
  const spansDays = !!event.endDate && event.endDate !== event.date;
  const continues = spansDays && !!day && day !== event.date;
  const endsHere = continues && day === event.endDate;
  const timeLabel = event.allDay ? 'Tüm gün' : continues
    ? endsHere ? `Bitiş: ${event.end}` : 'Devam ediyor' : spansDays ? `Başlangıç: ${event.start}` : `${event.start} – ${event.end}`;

  return (
    <View style={styles.row}>
      <View style={styles.timeColumn}>
        <Txt style={styles.start}>{event.allDay ? 'Tüm' : endsHere ? event.end : continues ? 'Sürüyor' : event.start}</Txt>
        <Txt style={styles.end}>{event.allDay ? 'gün' : endsHere ? 'Bitiş' : continues ? '' : spansDays ? 'Başlangıç' : event.end}</Txt>
        <View style={[styles.dot, { backgroundColor: event.color }]} />
      </View>
      <View style={[styles.card, { backgroundColor: `${event.color}20` }]}>
        <Pressable accessibilityRole={onPress ? 'button' : undefined}
          accessibilityLabel={`${event.title}, ${timeLabel}${completed ? ', tamamlandı' : ''}${onPress ? ', düzenle' : ''}`}
          onPress={onPress} style={({ pressed }) => [styles.edit, pressed && styles.pressed]}>
        <View style={styles.heading}>
          <Txt style={[styles.title, completed && styles.completedTitle]}>{event.title}</Txt>
          {onPress && <ChevronRight size={20} strokeWidth={2.2} color={colors.primary} />}
        </View>
        {!!event.note && <Txt numberOfLines={2} style={styles.note}>{event.note}</Txt>}
        <View style={styles.details}>
          <View style={styles.detail}>
            <Clock3 size={14} strokeWidth={2} color={colors.primary} />
            <Txt style={styles.detailText}>{spansDays ? `${event.date.slice(8)}.${event.date.slice(5, 7)} – ${event.endDate?.slice(8)}.${event.endDate?.slice(5, 7)}` : event.allDay ? 'Tüm gün' : duration}</Txt>
          </View>
          {event.repeat !== 'Tekrarlama yok' && (
            <View style={styles.detail}>
              <Repeat2 size={14} strokeWidth={2} color={colors.primary} />
              <Txt style={styles.detailText}>{event.repeat}</Txt>
            </View>
          )}
          {completed && <Txt style={styles.detailText}>Tamamlandı</Txt>}
        </View>
        </Pressable>
        {onPress && occursOn(event, occurrence) && <Pressable accessibilityRole="button"
          accessibilityLabel={`${event.title}: ${completed ? 'Tamamlamayı geri al' : 'Tamamla'}`}
          onPress={() => toggleEventCompletion(event.id, occurrence)}
          style={({ pressed }) => [styles.completion, pressed && styles.pressed]}>
          <CompletionIcon size={17} strokeWidth={2.3} color={colors.primary} />
          <Txt style={styles.detailText}>{completed ? 'Geri al' : 'Tamamla'}</Txt>
        </Pressable>}
      </View>
    </View>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  row: { flexDirection: 'row', gap: space.md, marginBottom: space.md },
  pressed: { opacity: 0.65 },
  timeColumn: { width: 48, alignItems: 'center', paddingTop: space.lg },
  start: { fontFamily: type.bold, fontSize: 13 },
  end: { fontSize: 12, color: '#646B60' },
  dot: { width: 6, height: 6, borderRadius: 3, marginTop: space.sm },
  card: { flex: 1, borderRadius: 18, borderWidth: 1, borderColor: '#FFFFFF80' },
  edit: { paddingHorizontal: space.lg, paddingTop: space.lg, paddingBottom: space.sm },
  completion: { flexDirection: 'row', gap: space.xs, alignSelf: 'flex-start', alignItems: 'center',
    minHeight: 44, paddingHorizontal: space.md, borderRadius: 12, backgroundColor: colors.surface,
    marginHorizontal: space.lg, marginBottom: space.sm },
  heading: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  title: { flex: 1, fontFamily: type.bold, fontSize: 15, lineHeight: 22 },
  completedTitle: { color: colors.muted, textDecorationLine: 'line-through' },
  note: { color: '#62675D', fontSize: 13, lineHeight: 20, marginTop: 5 },
  details: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, marginTop: space.md },
  detail: { flexDirection: 'row', gap: 5, alignItems: 'center' },
  detailText: { fontSize: 12, color: colors.primary, fontFamily: type.medium },
});
