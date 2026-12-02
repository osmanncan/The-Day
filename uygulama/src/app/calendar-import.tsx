import { useRef, useState } from 'react';
import { CalendarDays, Check, Download, FileText } from 'lucide-react-native';
import { Button, Card, Header, Screen, Txt, s } from '@/shared/ui';
import { SettingsRow, SettingsSection } from '@/features/settings/components/SettingsUI';
import { deviceCalendarAvailable, getDeviceCalendars, readDeviceCalendars, type SourceCalendar } from '@/features/calendar/import/device';
import { parseIcs } from '@/features/calendar/import/ics';
import { CalendarImportError, newImportEvents } from '@/features/calendar/import/normalize';
import { pickIcs } from '@/features/calendar/import/pickIcs';
import type { CalendarEvent } from '@/features/calendar/types';
import { fromKey } from '@/features/calendar/utils/date';
import { space, type } from '@/shared/theme';
import { useApp } from '@/state/AppContext';

export default function CalendarImportScreen() {
  const { events, importEvents, storageError } = useApp();
  const [calendars, setCalendars] = useState<SourceCalendar[]>();
  const [selected, setSelected] = useState<string[]>([]);
  const [preview, setPreview] = useState<{ label: string; events: CalendarEvent[] }>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const pending = useRef(false);
  const additions = preview ? newImportEvents(events, preview.events) : [];
  const duplicateCount = preview ? preview.events.length - additions.length : 0;

  async function run(action: () => Promise<void>) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setMessage('');
    try { await action(); }
    catch (error) {
      setMessage(error instanceof CalendarImportError ? error.message : 'Takvim okunamadı. Kaynağı kontrol edip tekrar dene.');
    } finally { pending.current = false; setBusy(false); }
  }

  return <Screen>
    <Header title="Takvimini içe aktar" back />
    <SettingsSection title="Nasıl aktarılır?">
      {deviceCalendarAvailable && <Txt style={{ marginBottom: space.sm }}>
        Google veya iCloud takvimin cihazında görünüyorsa <Txt style={{ fontFamily: type.bold }}>Cihazdaki takvimleri göster</Txt>’e dokun. Takvim iznini ver, takvimini seç ve önizle.
      </Txt>}
      {deviceCalendarAvailable && <Txt style={{ marginBottom: space.sm }}>
        Takvim görünmüyorsa telefonunun hesap ayarlarında ilgili hesabın Takvim eşitlemesini aç.
      </Txt>}
      <Txt style={{ marginBottom: space.sm }}>
        {deviceCalendarAvailable ? 'İstersen kaynak' : 'Kaynak'} takvimden dışa aktardığın <Txt style={{ fontFamily: type.bold }}>.ics dosyasını</Txt> seç.
      </Txt>
      <Txt style={{ marginBottom: space.sm }}>Önizlemeyi kontrol et ve <Txt style={{ fontFamily: type.bold }}>Etkinlikleri aktar</Txt>’a dokun.</Txt>
      <Txt style={s.muted}>Etkinlikler bir kez kopyalanır. Kaynak takvimdeki sonraki değişiklikler burada görünmez.</Txt>
    </SettingsSection>
    <SettingsSection title="Takvim kaynakları">
      {deviceCalendarAvailable && <SettingsRow icon={CalendarDays} title="Cihazdaki takvimleri göster" disabled={busy}
        description="Cihaza bağlı Google, iCloud ve diğer takvimler."
        onPress={() => void run(async () => { setCalendars(await getDeviceCalendars()); setSelected([]); setPreview(undefined); })} />}
      <SettingsRow icon={FileText} title="ICS dosyası seç" disabled={busy} description="Google Takvim, Apple Takvim veya Outlook dışa aktarma dosyası."
        onPress={() => void run(async () => {
          const file = await pickIcs();
          if (!file) return;
          const items = await parseIcs(file.text);
          setCalendars(undefined);
          setSelected([]);
          setPreview({ label: file.title, events: items });
        })} />
    </SettingsSection>
    {calendars && <SettingsSection title="Takvim seç">
      {!calendars.length && <Txt>Cihaza bağlı takvim bulunamadı. Hesabı cihaz ayarlarından ekleyebilir veya ICS dosyası seçebilirsin.</Txt>}
      {calendars.map(calendar => <SettingsRow key={calendar.id} icon={selected.includes(calendar.id) ? Check : CalendarDays}
        title={calendar.title} description={calendar.source || undefined} value={selected.includes(calendar.id) ? 'Seçili' : undefined}
        disabled={busy} onPress={() => {
          setPreview(undefined);
          setSelected(current => current.includes(calendar.id) ? current.filter(id => id !== calendar.id) : [...current, calendar.id]);
        }} />)}
      {calendars.length > 0 && <Button title="Seçilenleri önizle" disabled={busy || !selected.length} secondary onPress={() => void run(async () => {
        setPreview({ label: 'Seçilen takvimler', events: await readDeviceCalendars(selected) });
      })} />}
    </SettingsSection>}
    {busy && <Txt accessibilityLiveRegion="polite">Takvim okunuyor…</Txt>}
    {preview && <Card style={{ gap: space.sm, marginBottom: space.lg }}>
      <Txt accessibilityRole="header" style={s.sectionTitle}>Aktarım önizlemesi</Txt>
      <Txt>{preview.label}</Txt>
      <Txt>{additions.length} yeni etkinlik{duplicateCount > 0 ? ` · ${duplicateCount} zaten mevcut` : ''}</Txt>
      {[...additions].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5).map(event => <Txt key={event.id} numberOfLines={2}>
        {fromKey(event.date).toLocaleDateString('tr-TR')} · {event.title}
      </Txt>)}
      <Button title="Etkinlikleri aktar" icon={Download} disabled={busy || storageError || !additions.length} onPress={() => {
        importEvents(additions);
        setPreview(undefined);
        setMessage(`${additions.length} etkinlik takvimine eklendi.`);
      }} />
    </Card>}
    <Txt style={s.muted}>Cihaz takvimleri son 1 yıl ve gelecek 2 yıl için okunur. ICS dosyasında tekil etkinlikler tarih sınırı olmadan, tekrarlar aynı aralıkta ayrı etkinlikler olarak alınır. Kaynak hatırlatıcılar aktarılmaz.</Txt>
    {!!message && <Txt accessibilityLiveRegion="polite" style={{ marginTop: space.md }}>{message}</Txt>}
  </Screen>;
}
