import { useState } from 'react';
import { FlatList, Keyboard, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CalendarDays, Clock3 } from 'lucide-react-native';
import { Calendar } from '@/features/calendar/components/Calendar';
import { dateKey, fromKey } from '@/features/calendar/utils/date';
import { isEventDate, isEventTime } from '@/features/calendar/utils/validation';
import { Txt } from '@/shared/ui';
import { useAppColors } from '@/state/AppContext';
import { space, type } from '@/shared/theme';

const rowHeight = 44;
const hours = Array.from({ length: 24 }, (_, hour) => hour);
const minutes = Array.from({ length: 60 }, (_, minute) => minute);
const pad = (number: number) => String(number).padStart(2, '0');
const formatDate = (value: string) => fromKey(value).toLocaleDateString('tr-TR', { dateStyle: 'long' });

export function DateTimeField({ label, value, mode, onChange }: {
  label: string; value: string; mode: 'date' | 'time'; onChange: (value: string) => void;
}) {
  const colors = useAppColors();
  const [draft, setDraft] = useState<string | null>(null);
  const [month, setMonth] = useState(() => new Date());
  const day = mode === 'date';
  const Icon = day ? CalendarDays : Clock3;
  const valid = day ? isEventDate(value) : isEventTime(value);
  const display = !valid ? 'Seç' : day ? formatDate(value) : value;
  const close = () => setDraft(null);
  const open = () => {
    Keyboard.dismiss();
    const initial = valid ? value : day ? dateKey(new Date()) : '09:00';
    if (day) setMonth(fromKey(initial));
    setDraft(initial);
  };
  const [hour, minute] = day || draft === null ? [0, 0] : draft.split(':').map(Number);

  return <View style={styles.field}>
    <Txt style={styles.label}>{label}</Txt>
    <Pressable accessibilityRole="button" accessibilityLabel={label + ', ' + display}
      accessibilityState={{ expanded: draft !== null }} onPress={open} style={[styles.input, { backgroundColor: colors.soft }]}>
      <Icon size={18} strokeWidth={2} color={colors.primary} />
      <Txt style={styles.value}>{display}</Txt>
    </Pressable>
    {draft !== null && <Modal visible transparent animationType="fade" onRequestClose={close}>
      <SafeAreaView style={styles.overlay}>
        <View accessibilityViewIsModal style={[styles.dialog, { backgroundColor: colors.surface }]}>
          <View style={styles.heading}>
            <Txt accessibilityRole="header" style={styles.title}>{label}</Txt>
            <Txt style={{ color: colors.muted }}>{day ? formatDate(draft) : draft}</Txt>
          </View>
          {day ? <ScrollView style={styles.dateBody} keyboardShouldPersistTaps="handled">
            <Calendar compact month={month} selected={draft} events={[]} onSelect={setDraft} onMonth={setMonth} />
          </ScrollView> : <View style={styles.timeBody}>
            <TimeColumn label="Saat" values={hours} selected={hour} onSelect={next => setDraft(pad(next) + ':' + pad(minute))} />
            <TimeColumn label="Dakika" values={minutes} selected={minute} onSelect={next => setDraft(pad(hour) + ':' + pad(next))} />
          </View>}
          <View style={styles.actions}>
            <Pressable accessibilityRole="button" onPress={close}
              style={[styles.action, { backgroundColor: colors.soft }]}>
              <Txt style={[styles.value, { color: colors.primary }]}>Vazgeç</Txt>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => { onChange(draft); close(); }}
              style={[styles.action, { backgroundColor: colors.primary }]}>
              <Txt style={[styles.value, { color: '#FFFFFF' }]}>{day ? 'Tarihi seç' : 'Saati seç'}</Txt>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </Modal>}
  </View>;
}

function TimeColumn({ label, values, selected, onSelect }: {
  label: string; values: number[]; selected: number; onSelect: (value: number) => void;
}) {
  const colors = useAppColors();
  return <View style={styles.timeColumn}>
    <Txt style={styles.listLabel}>{label}</Txt>
    <FlatList data={values} initialScrollIndex={Math.max(0, selected - 1)} extraData={selected}
      keyExtractor={String} getItemLayout={(_, index) => ({ length: rowHeight, offset: rowHeight * index, index })}
      renderItem={({ item }) => <Pressable accessibilityRole="button" accessibilityLabel={label + ' ' + pad(item)}
        accessibilityState={{ selected: item === selected }} onPress={() => onSelect(item)}
        style={[styles.timeOption, { backgroundColor: item === selected ? colors.soft : colors.surface }]}>
        <Txt numberOfLines={1} maxFontSizeMultiplier={1.5} style={[styles.timeText, { color: colors.primary }]}>{pad(item)}</Txt>
      </Pressable>} />
  </View>;
}

const styles = StyleSheet.create({
  field: { flex: 1, minWidth: 0 },
  label: { fontFamily: type.medium, fontSize: 13, marginBottom: space.xs },
  input: { minHeight: 48, paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: 12,
    flexDirection: 'row', alignItems: 'center', gap: space.sm },
  value: { fontFamily: type.medium, flexShrink: 1 },
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: space.md, paddingVertical: space.sm,
    backgroundColor: 'rgba(19, 22, 20, 0.52)' },
  dialog: { width: '100%', maxWidth: 400, maxHeight: '100%', flexShrink: 1, borderRadius: 22, padding: space.md, gap: space.md },
  heading: { paddingHorizontal: space.xs, gap: space.xs },
  title: { fontFamily: type.bold, fontSize: 18, lineHeight: 24 },
  dateBody: { flexGrow: 0, flexShrink: 1 },
  timeBody: { flexDirection: 'row', height: 192, flexShrink: 1, gap: space.md },
  timeColumn: { flex: 1, minWidth: 0, gap: space.xs },
  listLabel: { fontFamily: type.bold, textAlign: 'center' },
  timeOption: { height: rowHeight, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  timeText: { fontFamily: type.bold, fontSize: 18 },
  actions: { flexDirection: 'row', gap: space.sm },
  action: { flex: 1, minHeight: 46, borderRadius: 12, padding: space.sm, justifyContent: 'center', alignItems: 'center' },
});
