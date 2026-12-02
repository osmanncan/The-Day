import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Switch, TextInput, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Bell, Check, Repeat2, Trash2, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card, Chip, Header, IconButton, Screen, Txt } from '@/shared/ui';
import { DateTimeField } from '@/features/calendar/components/DateTimeField';
import { EventOptions } from '@/features/calendar/components/EventOptions';
import { ReminderPermissionOptions } from '@/features/calendar/reminders/ReminderPermissionOptions';
import { useReminderPermissions } from '@/features/calendar/reminders/useReminderPermissions';
import { dateKey, fromKey, isEventCompleted, startsOn } from '@/features/calendar/utils/date';
import { isEventDate, isEventTime, validateEvent } from '@/features/calendar/utils/validation';
import { eventCategories, getEventCategory, type CalendarEvent, type EventCategory, type Repeat } from '@/features/calendar/types';
import { useApp, useAppColors } from '@/state/AppContext';
import { type AppColors, space, type } from '@/shared/theme';

const noReminder = 'Hatırlatma yok';
const reminders = [noReminder, 'Etkinlik saatinde', '10 dakika önce', '30 dakika önce', '1 gün önce'];
const repeats: Repeat[] = ['Tekrarlama yok', 'Her gün', 'Her hafta', 'Her ay'];
const eventColors = [
  ['#8D9C7E', 'Adaçayı'], ['#B3A1C9', 'Lavanta'], ['#D5AB83', 'Kum'], ['#8FA9BB', 'Mavi'], ['#C98F89', 'Gül'],
];
const close = () => router.canGoBack() ? router.back() : router.replace('/');

export default function EventScreen() {
  const { id, date } = useLocalSearchParams<{ id?: string; date?: string }>();
  const { events } = useApp();
  const existing = events.find(event => event.id === id);
  const [scope, setScope] = useState<'one' | 'series'>();
  if (id && !existing) return <Screen>
    <Header title="Etkinlik bulunamadı." subtitle="ETKİNLİK" />
    <Button title="Takvime dön" onPress={close} />
  </Screen>;

  const requestedDate = date && isEventDate(date) ? date : undefined;
  const recurring = existing && existing.repeat !== 'Tekrarlama yok';
  const occurrence = recurring && requestedDate && startsOn(existing, requestedDate) ? requestedDate : undefined;
  if (occurrence && !scope) return <Screen>
    <Header title="Hangi etkinliği düzenleyelim?" subtitle="TEKRARLANAN ETKİNLİK" back />
    <Card style={{ gap: space.md }}>
      <Txt>{fromKey(occurrence).toLocaleDateString('tr-TR', { dateStyle: 'long' })}</Txt>
      <Button title="Yalnızca bu etkinlik" onPress={() => setScope('one')} />
      <Button title="Tüm seri" secondary onPress={() => setScope('series')} />
    </Card>
  </Screen>;
  return <EventForm key={`${existing?.id ?? requestedDate ?? 'new'}:${scope ?? ''}`}
    existing={existing} requestedDate={requestedDate} occurrence={scope === 'one' ? occurrence : undefined} />;
}

function EventForm({ existing, requestedDate, occurrence }: { existing?: CalendarEvent; requestedDate?: string; occurrence?: string }) {
  const colors = useAppColors();
  const styles = createStyles(colors);
  const { saveEvent, removeEvent, updateOccurrence } = useApp();
  const reminderPermissions = useReminderPermissions();
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const submitting = useRef(false);
  const [title, setTitle] = useState(existing?.title ?? '');
  const [category, setCategory] = useState<EventCategory>(getEventCategory(existing?.category));
  const [date, setDate] = useState(occurrence ?? existing?.date ?? requestedDate ?? dateKey(new Date()));
  const [endDate, setEndDate] = useState(existing?.endDate);
  const [start, setStart] = useState(existing?.start ?? '09:00');
  const [end, setEnd] = useState(existing?.end ?? '10:00');
  const [allDay, setAllDay] = useState(existing?.allDay ?? false);
  const [reminder, setReminder] = useState(existing?.reminder ?? noReminder);
  const [repeat, setRepeat] = useState<Repeat>(occurrence ? 'Tekrarlama yok' : existing?.repeat ?? 'Tekrarlama yok');
  const [repeatUntil, setRepeatUntil] = useState(occurrence ? undefined : existing?.repeatUntil);
  const [note, setNote] = useState(existing?.note ?? '');
  const [color, setColor] = useState(existing?.color ?? eventColors[0][0]);
  const [attemptedSave, setAttemptedSave] = useState(false);
  const [expanded, setExpanded] = useState<'reminder' | 'repeat' | null>(null);
  const [deleting, setDeleting] = useState(false);
  const validationError = validateEvent(title, date, start, end, allDay, endDate ?? date)
    ?? (repeat !== 'Tekrarlama yok' && endDate && endDate > date ? 'Farklı günlere yayılan etkinlikler tek seferlik kaydedilir.' : null)
    ?? (repeat !== 'Tekrarlama yok' && repeatUntil !== undefined && (!isEventDate(repeatUntil) || repeatUntil < date)
      ? 'Tekrarın bitiş tarihi başlangıç tarihinde veya sonrasında olmalı.' : null);

  const save = () => {
    setAttemptedSave(true);
    if (validationError || submitting.current) return;
    submitting.current = true;
    const event: CalendarEvent = {
      id: (!occurrence && existing?.id) || `event-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: title.trim(), category, date, endDate: endDate === date ? undefined : endDate, allDay,
      start: isEventTime(start) ? start : '09:00',
      end: isEventTime(end) ? end : '10:00',
      reminder, repeat, note: note.trim(), color,
      repeatUntil: repeat === 'Tekrarlama yok' ? undefined : repeatUntil,
      skippedDates: !occurrence && repeat !== 'Tekrarlama yok' ? existing?.skippedDates : undefined,
      completed: existing && repeat === 'Tekrarlama yok'
        ? isEventCompleted(existing, occurrence ?? date) : undefined,
      completedDates: repeat !== 'Tekrarlama yok' ? existing?.completedDates : undefined,
    };
    if (occurrence && existing) updateOccurrence(existing.id, occurrence, event);
    else saveEvent(event);
    router.dismissTo({ pathname: '/', params: { date, saved: String(Date.now()) } });
  };

  const remove = () => {
    if (!existing || submitting.current) return;
    submitting.current = true;
    if (occurrence) updateOccurrence(existing.id, occurrence);
    else removeEvent(existing.id);
    router.dismissTo({ pathname: '/', params: { date: requestedDate ?? existing.date } });
  };

  return <Screen keyboardAware>
      <Header title={existing ? 'Planına bir dokunuş.' : 'Gününe bir plan ekle.'}
        subtitle={existing ? 'ETKİNLİĞİ DÜZENLE' : 'YENİ ETKİNLİK'}
        right={<IconButton icon={X} label="Kapat" onPress={close} />} />
      <Txt style={styles.label}>Etkinlik başlığı</Txt>
      <TextInput accessibilityLabel="Etkinlik başlığı" placeholder="Örn. Bir kahve molası" placeholderTextColor={colors.muted}
        value={title} onChangeText={setTitle} maxLength={100} style={styles.titleInput} />
      <Txt style={[styles.label, styles.categoryLabel]}>Kategori</Txt>
      <View style={styles.categories}>
        {eventCategories.map(item => <Chip key={item} title={item} active={category === item} onPress={() => setCategory(item)} />)}
      </View>
      <View style={styles.swatches}>
        {eventColors.map(([value, name]) => <Pressable key={value} accessibilityRole="button"
          accessibilityLabel={`${name} etkinlik rengi`} accessibilityState={{ selected: color === value }}
          onPress={() => setColor(value)} style={[styles.swatch, color === value && { borderColor: colors.primary }]}>
          <View style={[styles.swatchFill, { backgroundColor: value }]}>
            {color === value && <Check size={17} strokeWidth={2.5} color={colors.ink} />}
          </View>
        </Pressable>)}
      </View>
      <Card style={styles.group}>
        <Txt accessibilityRole="header" style={styles.heading}>Tarih ve saat</Txt>
        <DateTimeField label="Tarih" value={date} mode="date" onChange={setDate} />
        <View style={styles.switchRow}>
          <Txt style={[styles.label, styles.flex]}>Birden fazla gün</Txt>
          <Switch accessibilityLabel="Birden fazla gün" value={endDate !== undefined}
            onValueChange={enabled => setEndDate(enabled ? date : undefined)} trackColor={{ true: colors.primary }} />
        </View>
        {endDate !== undefined && <DateTimeField label="Bitiş tarihi" value={endDate} mode="date" onChange={setEndDate} />}
        <View style={styles.switchRow}>
          <View style={styles.flex}>
            <Txt style={styles.label}>Tüm gün</Txt>
            {allDay && <Txt style={styles.caption}>Etkinlik gün boyunca takvimde görünür.</Txt>}
          </View>
          <Switch accessibilityLabel="Tüm gün" value={allDay} onValueChange={setAllDay}
            trackColor={{ false: colors.line, true: colors.primary }} thumbColor="#fff" />
        </View>
        {!allDay && <View style={[styles.times, (width < 360 || fontScale > 1.3) && styles.stackedTimes]}>
          <DateTimeField label="Başlangıç" value={start} mode="time" onChange={setStart} />
          <DateTimeField label="Bitiş" value={end} mode="time" onChange={setEnd} />
        </View>}
      </Card>
      <Card style={[styles.group, styles.section]}>
        <EventOptions title="Hatırlatıcı" icon={Bell} value={reminder} options={reminders} expanded={expanded === 'reminder'}
          onToggle={() => setExpanded(expanded === 'reminder' ? null : 'reminder')}
          onSelect={value => {
            if (reminder === noReminder && value !== noReminder) {
              reminderPermissions.offerFirstPermission();
            }
            setReminder(value);
            setExpanded(null);
          }} />
        {reminder !== noReminder && <ReminderPermissionOptions controls={reminderPermissions} inEvent />}
        {allDay && reminder !== noReminder && <Txt style={styles.caption}>Tüm gün etkinliklerinin hatırlatma saati 09:00.</Txt>}
        {!occurrence && <>
        <View style={styles.divider} />
        <EventOptions title="Tekrarlama" icon={Repeat2} value={repeat} options={repeats} expanded={expanded === 'repeat'}
          onToggle={() => setExpanded(expanded === 'repeat' ? null : 'repeat')}
          onSelect={value => { setRepeat(value); setExpanded(null); }} />
        {repeat !== 'Tekrarlama yok' && <>
          <View style={styles.switchRow}>
            <Txt style={[styles.label, styles.flex]}>Tekrar bitiş tarihi</Txt>
            <Switch accessibilityLabel="Tekrar bitiş tarihi" value={repeatUntil !== undefined}
              onValueChange={enabled => setRepeatUntil(enabled ? date : undefined)} trackColor={{ true: colors.primary }} />
          </View>
          {repeatUntil !== undefined && <DateTimeField label="Son tekrar" value={repeatUntil} mode="date" onChange={setRepeatUntil} />}
        </>}
        </>}
      </Card>
      <Txt style={[styles.label, styles.noteLabel]}>Not <Txt style={styles.caption}>· İsteğe bağlı</Txt></Txt>
      <TextInput accessibilityLabel="Etkinlik notu" multiline value={note} onChangeText={setNote} maxLength={2000}
        placeholder="Aklında kalmasını istediğin detaylar…" placeholderTextColor={colors.muted} textAlignVertical="top" style={styles.note} />
      {existing && existing.repeat !== 'Tekrarlama yok' &&
        <Txt style={[styles.caption, styles.section]}>{occurrence ? 'Yalnızca seçili günün etkinliği değişecek.' : 'Değişiklikler etkinliğin tüm tekrarlarına uygulanır.'}</Txt>}
      {attemptedSave && validationError && <Txt accessibilityRole="alert" style={styles.error}>{validationError}</Txt>}
      <View style={[styles.actions, { paddingBottom: insets.bottom }]}>
        <Button title={existing ? 'Değişiklikleri Kaydet' : 'Etkinliği Kaydet'} icon={Check} onPress={save} />
        {existing && (deleting ? <Card style={styles.group}>
          <Txt>{occurrence || existing.repeat === 'Tekrarlama yok' ? 'Bu etkinlik silinsin mi?' : 'Etkinlik ve tüm tekrarları silinsin mi?'}</Txt>
          <Button title="Evet, etkinliği sil" icon={Trash2} onPress={remove} />
          <Button title="Vazgeç" secondary icon={X} onPress={() => setDeleting(false)} />
        </Card> : <Pressable accessibilityRole="button" onPress={() => setDeleting(true)} style={styles.delete}>
          <Trash2 size={17} strokeWidth={2} color={colors.danger} />
          <Txt style={styles.deleteText}>Etkinliği sil</Txt>
        </Pressable>)}
      </View>
  </Screen>;
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  flex: { flex: 1 },
  titleInput: { fontFamily: type.editorial, fontSize: 24, color: colors.ink, paddingVertical: space.md, borderBottomWidth: 1, borderColor: colors.line },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs, marginTop: space.sm, marginBottom: space.lg },
  swatch: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'transparent', borderRadius: 22 },
  swatchFill: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  label: { fontFamily: type.bold, fontSize: 14 },
  categoryLabel: { marginTop: space.lg },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.sm },
  heading: { fontFamily: type.bold, fontSize: 16 },
  group: { gap: space.md },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 46 },
  times: { flexDirection: 'row', gap: space.md },
  stackedTimes: { flexDirection: 'column' },
  section: { marginTop: space.lg },
  divider: { height: 1, backgroundColor: colors.line },
  caption: { color: '#62695E', fontSize: 13, lineHeight: 19 },
  noteLabel: { marginTop: space.xl, marginBottom: space.sm },
  note: { minHeight: 104, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 16, padding: space.lg, fontFamily: type.regular, fontSize: 14, color: colors.ink, lineHeight: 22 },
  error: { color: colors.danger, marginTop: space.lg },
  actions: { marginTop: space.xl, gap: space.md },
  delete: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: space.sm, minHeight: 44 },
  deleteText: { color: colors.danger, fontFamily: type.medium },
});
