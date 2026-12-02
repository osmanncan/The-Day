import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Check, Crown, ImagePlus, X } from 'lucide-react-native';
import { Button, Card, Header, Screen, Txt } from '@/shared/ui';
import { CalendarPhotoHeader } from '@/features/calendar/photo/CalendarPhotoHeader';
import { type CalendarPhoto, useCalendarPhoto } from '@/features/calendar/photo/CalendarPhotoContext';
import { PhotoCropFrame } from '@/features/calendar/photo/PhotoCropFrame';
import { usePremium } from '@/features/premium/PremiumContext';
import { PhotoSelectionError, pickCalendarPhoto } from '@/features/calendar/photo/pickCalendarPhoto';
import { useAppColors } from '@/state/AppContext';
import { space, type } from '@/shared/theme';

export default function CalendarPhotoScreen() {
  const { photo, ready, save } = useCalendarPhoto();
  const { canUsePremium } = usePremium();
  const colors = useAppColors();
  const [removing, setRemoving] = useState(false);
  const [removalError, setRemovalError] = useState(false);
  const [dragging, setDragging] = useState(false);
  const removeLocalPhoto = async () => {
    setRemovalError(false);
    setRemoving(true);
    try { await save(null); } catch { setRemovalError(true); }
    finally { setRemoving(false); }
  };
  return <Screen scrollEnabled={!dragging}>
    <Header title="Takvimine bir fotoğraf." subtitle="PREMIUM" back />
    {!canUsePremium ? <Card style={styles.demo}>
      <Crown size={24} color={colors.primary} />
      <Txt style={styles.title}>Takvim başlığı fotoğrafı Premium’a dahil.</Txt>
      {!!photo && <Txt>Fotoğrafın bu cihazda saklanıyor. Premium tekrar açıldığında başlığında görünür.</Txt>}
      <Button title="Premium planlarına bak" onPress={() => router.push('/premium')} />
      {!!photo && <Button title="Cihazdaki fotoğrafı kaldır" icon={X} secondary disabled={removing} onPress={removeLocalPhoto} />}
      {removalError && <Txt accessibilityRole="alert" style={{ color: colors.danger }}>Fotoğraf kaldırılamadı. Tekrar dene.</Txt>}
    </Card> : ready ? <PhotoEditor initial={photo} save={save} onDragChange={setDragging} />
      : <Txt style={{ color: colors.muted }}>Başlık hazırlanıyor…</Txt>}
  </Screen>;
}

function PhotoEditor({ initial, save, onDragChange }: {
  initial: CalendarPhoto | null; save: (photo: CalendarPhoto | null) => Promise<void>;
  onDragChange: (dragging: boolean) => void;
}) {
  const colors = useAppColors();
  const { hasAccess } = usePremium();
  const [draft, setDraft] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const run = async (operation: () => Promise<void>, message: string) => {
    if (!hasAccess() || inFlight.current) return;
    inFlight.current = true;
    setError('');
    setBusy(true);
    try {
      await operation();
    } catch (cause) {
      if (mounted.current) setError(cause instanceof PhotoSelectionError ? cause.message : message);
    } finally {
      inFlight.current = false;
      if (mounted.current) setBusy(false);
    }
  };

  const choose = () => run(async () => {
    const next = await pickCalendarPhoto(hasAccess);
    if (next && mounted.current && hasAccess()) setDraft(next);
  }, 'Fotoğraf açılamadı. Galeri erişimini ve dosya biçimini kontrol edip tekrar dene.');

  const apply = () => run(async () => {
    await save(draft);
    if (mounted.current) router.dismissTo('/');
  }, 'Fotoğraf tercihi kaydedilemedi. Tekrar deneyebilirsin.');

  return <>
    <Txt style={styles.description}>Fotoğraf cihazında kalır.</Txt>
      {draft && <>
        <PhotoCropFrame photo={draft} onDragChange={onDragChange}
          onChange={crop => setDraft(current => current && { ...current, crop })} />
        <Txt accessibilityRole="header" style={styles.title}>Takvim başlığının önizlemesi</Txt>
        <CalendarPhotoHeader photo={draft} preview />
      </>}
      {!draft && initial && <View style={styles.defaultPreview}>
        <Txt accessibilityRole="header" style={styles.title}>Varsayılan başlık</Txt>
        <CalendarPhotoHeader photo={null} preview />
      </View>}
      <View style={styles.actions}>
        <Txt style={{ color: colors.muted }}>Uygulama yalnızca seçtiğin fotoğrafa erişir.</Txt>
        <Button title={busy ? 'Hazırlanıyor…' : draft ? 'Fotoğrafı değiştir' : 'Galeriden fotoğraf seç'}
          icon={ImagePlus} onPress={choose} secondary={!!draft} disabled={busy} />
        {draft && <Button title="Fotoğrafı kaldır" icon={X} secondary onPress={() => setDraft(null)} disabled={busy} />}
        {(draft || initial) && <Button title="Başlığa uygula" icon={Check} onPress={apply}
          disabled={busy || draft === initial} />}
      </View>
    {error ? <Txt accessibilityRole="alert" style={[styles.error, { color: colors.danger }]}>{error}</Txt> : null}
  </>;
}

const styles = StyleSheet.create({
  description: { color: '#555D53', fontSize: 14, lineHeight: 22, marginBottom: space.md },
  demo: { gap: space.sm, marginTop: space.sm },
  title: { fontFamily: type.bold, fontSize: 16, lineHeight: 23, marginBottom: space.sm },
  actions: { gap: space.sm, marginTop: space.md },
  defaultPreview: { marginTop: space.lg },
  error: { marginTop: space.md, fontSize: 14 },
});
