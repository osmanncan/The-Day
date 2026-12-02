import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { CalendarDays, Check, Plus, X } from 'lucide-react-native';
import { Calendar } from '@/features/calendar/components/Calendar';
import { EventCard } from '@/features/calendar/components/EventCard';
import { Button, Card, Chip, Screen, Txt } from '@/shared/ui';
import { DayNavigator } from '@/features/calendar/components/DayNavigator';
import { decemberPhotoEvents } from '@/features/calendar/data/events';
import { CalendarPhotoHeader } from '@/features/calendar/photo/CalendarPhotoHeader';
import { useCalendarPhoto } from '@/features/calendar/photo/CalendarPhotoContext';
import { firstProfileName } from '@/features/account/profileName';
import { usePremium } from '@/features/premium/PremiumContext';
import { useApp, useAppColors } from '@/state/AppContext';
import { useAuth } from '@/state/AuthContext';
import { dateKey, eventsOn, fromKey, weekDays } from '@/features/calendar/utils/date';
import { type AppColors, space, type } from '@/shared/theme';

export default function CalendarScreen() {
  const colors = useAppColors();
  const styles = createStyles(colors);
  const { events: savedEvents, storageError, syncPending, syncFailed, syncConflict } = useApp();
  const { session } = useAuth();
  const events = __DEV__
    ? [...savedEvents.filter(event => !event.id.startsWith('welcome-december-')), ...decemberPhotoEvents]
    : savedEvents;
  const { canUsePremium } = usePremium();
  const { photo } = useCalendarPhoto();
  const { date: requestedDate, saved } = useLocalSearchParams<{ date?: string; saved?: string }>();
  const [selection, setSelection] = useState(dateKey(new Date()));
  const [month, setMonth] = useState(new Date());
  const [lastRequest, setLastRequest] = useState<string>();
  const [showSaved, setShowSaved] = useState(false);
  const [mode, setMode] = useState<'month' | 'week' | 'day' | 'search'>('month');
  const [query, setQuery] = useState('');

  const validRequest = typeof requestedDate === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(requestedDate)
    && dateKey(fromKey(requestedDate)) === requestedDate;
  if (validRequest && `${requestedDate}:${saved}` !== lastRequest) {
    setSelection(requestedDate);
    setMonth(fromKey(requestedDate));
    setLastRequest(`${requestedDate}:${saved}`);
    setShowSaved(!!saved);
  }

  const selectedDate = fromKey(selection);
  const daily = eventsOn(events, selection);
  const isToday = selection === dateKey(new Date());
  const add = () => router.push({ pathname: '/event', params: { date: selection } });
  const selectDay = (key: string) => {
    setSelection(key);
    setShowSaved(false);
  };
  const changeMonth = (nextMonth: Date) => {
    const lastDay = new Date(nextMonth.getFullYear(), nextMonth.getMonth() + 1, 0).getDate();
    selectDay(dateKey(new Date(nextMonth.getFullYear(), nextMonth.getMonth(), Math.min(selectedDate.getDate(), lastDay))));
    setMonth(nextMonth);
  };
  const goToToday = () => {
    const today = new Date();
    selectDay(dateKey(today));
    setMonth(today);
  };
  const navigateDay = (key: string) => {
    selectDay(key);
    setMonth(fromKey(key));
  };
  const search = query.trim().toLocaleLowerCase('tr-TR');
  const matches = search ? events.filter(event => `${event.title} ${event.note ?? ''}`.toLocaleLowerCase('tr-TR').includes(search))
    .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start)) : [];
  const edit = (id: string, date: string) => router.push({ pathname: '/event', params: { id, date } });
  const editAction = (id: string, date: string) => id.startsWith('welcome-december-') ? undefined : () => edit(id, date);
  const timed = daily.filter(event => !event.allDay);
  const allDay = daily.filter(event => event.allDay);

  return (
    <Screen keyboardAware>
      <CalendarPhotoHeader photo={canUsePremium ? photo : null} title={firstProfileName(session?.user.user_metadata)}
        selected={selection} onSelect={navigateDay} onAdd={add} />
      <View style={styles.views}>
        <Chip title="Ay" active={mode === 'month'} onPress={() => setMode('month')} />
        <Chip title="Hafta" active={mode === 'week'} onPress={() => setMode('week')} />
        <Chip title="Gün" active={mode === 'day'} onPress={() => setMode('day')} />
        <Chip title="Etkinlik ara" active={mode === 'search'} onPress={() => setMode('search')} />
      </View>
      {mode === 'search' ? <>
        <TextInput accessibilityLabel="Etkinliklerde ara" placeholder="Başlık veya not ara" placeholderTextColor={colors.muted}
          style={styles.search} value={query} onChangeText={setQuery} />
        {search && !matches.length ? <Txt>Sonuç bulunamadı.</Txt> : matches.map(event => <View key={event.id}>
          <Txt style={styles.supportingText}>{fromKey(event.date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}</Txt>
          <EventCard event={event} onPress={editAction(event.id, event.date)} />
        </View>)}
      </> : <>
      {mode === 'month' ? <Calendar month={month} selected={selection} events={events} onSelect={selectDay} onMonth={changeMonth} />
        : <DayNavigator selected={selection} onSelect={navigateDay} weekly={mode === 'week'} />}
      <View style={styles.calendarFooter}>
        <View style={styles.legend}>
          <View style={styles.legendDot} />
          <Txt style={styles.supportingText}>{mode === 'month' ? 'Etkinlik olan gün' : mode === 'week' ? 'Haftanın akışı' : 'Günün akışı'}</Txt>
        </View>
        <Pressable accessibilityRole="button" onPress={goToToday}
          style={({ pressed }) => [styles.todayButton, pressed && styles.pressed]}>
          <CalendarDays size={16} strokeWidth={2} color={colors.primary} />
          <Txt style={styles.todayLabel}>Bugüne dön</Txt>
        </Pressable>
      </View>
      <View style={styles.divider} />
      {showSaved && (
        <View accessibilityRole="alert" style={styles.savedBanner}>
          <Check size={18} strokeWidth={2.2} color={colors.primary} />
          <Txt style={styles.savedText}>Etkinliğin takvimde.</Txt>
          <Pressable accessibilityRole="button" accessibilityLabel="Kaydedildi mesajını kapat"
            onPress={() => setShowSaved(false)} style={styles.dismiss}>
            <X size={18} color={colors.primary} />
          </Pressable>
        </View>
      )}
      {mode === 'week' ? weekDays(selection).map(key => {
        const items = eventsOn(events, key);
        return <View key={key} style={styles.weekSection}>
          <Txt accessibilityRole="header" style={styles.groupLabel}>{fromKey(key).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' })}</Txt>
          {items.length ? items.map(event => <EventCard key={event.id} event={event} day={key} onPress={editAction(event.id, key)} />)
            : <Txt style={styles.supportingText}>Etkinlik yok.</Txt>}
        </View>;
      }) : <>
      <View style={styles.agendaHeader}>
        <View style={styles.agendaTitle}>
          <Txt style={styles.eyebrow}>{isToday ? 'BUGÜNÜN AKIŞI' : 'GÜNÜN AKIŞI'}</Txt>
          <Txt accessibilityRole="header" style={styles.dateTitle}>
            {selectedDate.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' })}
          </Txt>
        </View>
        <View style={styles.countBadge}><Txt style={styles.countLabel}>{daily.length} etkinlik</Txt></View>
      </View>
      {mode === 'day' && allDay.length > 0 && <Txt accessibilityRole="header" style={styles.groupLabel}>Tüm gün</Txt>}
      {allDay.map(event => <EventCard key={event.id} event={event} day={selection} onPress={editAction(event.id, selection)} />)}
      {mode === 'day' && timed.length > 0 && <Txt accessibilityRole="header" style={styles.groupLabel}>Saatli etkinlikler</Txt>}
      {timed.map(event => <EventCard key={event.id} event={event} day={selection} onPress={editAction(event.id, selection)} />)}
      {daily.length === 0 && (
        <Card style={styles.emptyCard}>
          <View style={styles.emptyIcon}><CalendarDays color={colors.primary} size={28} strokeWidth={1.8} /></View>
          <Txt style={styles.emptyTitle}>{isToday ? 'Bugün sana ait.' : 'Yeni planlara yer var.'}</Txt>
          <Txt style={styles.emptyDescription}>Bu gün için henüz etkinlik yok.</Txt>
          <View style={styles.emptyAction}><Button title="Etkinlik oluştur" icon={Plus} onPress={add} secondary /></View>
        </Card>
      )}
      </>}
      </>}
      {storageError && <Txt accessibilityRole="alert" style={styles.error}>Cihaz belleğine erişilemedi. Değişiklikler bu oturumda kullanılabilir.</Txt>}
      {syncFailed ? <Txt accessibilityRole="alert" style={styles.error}>Eşitleme bekliyor. Takvimdeki cihaz kopyasını kullanmaya devam edebilirsin.</Txt>
        : syncPending ? <Txt accessibilityLiveRegion="polite">Etkinlikler eşitleniyor…</Txt>
        : syncConflict ? <Txt accessibilityRole="alert" style={styles.error}>Başka bir cihazda değiştirilen etkinlikler için takvimdeki güncel sürüm gösteriliyor.</Txt> : null}
    </Screen>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  views: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.md },
  weekSection: { marginBottom: space.lg },
  groupLabel: { fontFamily: type.bold, fontSize: 14, color: colors.primary, marginBottom: space.sm },
  search: { minHeight: 48, borderRadius: 14, paddingHorizontal: space.md, marginBottom: space.lg, backgroundColor: colors.surface, color: colors.ink, fontFamily: type.regular },
  calendarFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: space.sm, marginTop: space.md },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 5, height: 5, backgroundColor: colors.primary, borderRadius: 3 },
  supportingText: { color: '#62695E', fontSize: 12 },
  todayButton: { flexDirection: 'row', gap: 6, alignItems: 'center', minHeight: 44, paddingHorizontal: space.md, backgroundColor: colors.soft, borderRadius: 14 },
  todayLabel: { color: colors.primary, fontSize: 12, fontFamily: type.bold },
  pressed: { opacity: 0.65 },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: space.xl },
  savedBanner: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.soft, paddingLeft: space.md, borderRadius: 12, marginBottom: space.lg },
  savedText: { flex: 1, color: colors.primary, fontSize: 13 },
  dismiss: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  agendaHeader: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginBottom: space.lg },
  agendaTitle: { flex: 1 },
  eyebrow: { color: colors.primary, fontSize: 11, letterSpacing: 1.5, fontFamily: type.bold, marginBottom: 4 },
  dateTitle: { fontFamily: type.bold, fontSize: 18, lineHeight: 26 },
  countBadge: { backgroundColor: colors.soft, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6 },
  countLabel: { color: colors.primary, fontSize: 12, fontFamily: type.medium },
  emptyCard: { alignItems: 'center', paddingVertical: space.xl },
  emptyIcon: { backgroundColor: colors.soft, padding: space.lg, borderRadius: 22, marginBottom: space.lg },
  emptyTitle: { fontFamily: type.editorial, fontSize: 23, lineHeight: 32 },
  emptyDescription: { color: '#62695E', fontSize: 14, marginTop: space.sm },
  emptyAction: { width: '100%', marginTop: space.xl },
  error: { color: colors.danger, fontSize: 13, marginTop: space.lg },
});
