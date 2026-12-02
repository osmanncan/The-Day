import { useRef, useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { router } from 'expo-router';
import { Download, LogOut, Save, Trash2 } from 'lucide-react-native';
import { exportAccountData } from '@/features/account/exportData';
import { useCalendarPhoto } from '@/features/calendar/photo/CalendarPhotoContext';
import { Button, Card, Header, Screen, Txt, s } from '@/shared/ui';
import { space, type } from '@/shared/theme';
import { supabase } from '@/services/supabase/client';
import { useApp, useAppColors } from '@/state/AppContext';
import { useAuth } from '@/state/AuthContext';
import { removeAccountStorage } from '@/state/accountStorage';

type Action = 'profile' | 'export' | 'delete' | 'logout';

export default function AccountSettingsScreen() {
  const { session } = useAuth();
  const { events, saved, active, preferences, storageError } = useApp();
  const { photo, ready: photoReady } = useCalendarPhoto();
  const colors = useAppColors();
  const user = session?.user;
  const profileName = typeof user?.user_metadata.name === 'string' ? user.user_metadata.name : '';
  const [name, setName] = useState(profileName);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const [action, setAction] = useState<Action>();
  const [feedback, setFeedback] = useState('');
  const [deleted, setDeleted] = useState(false);
  const pending = useRef(false);
  const confirmed = ['SİL', 'SIL'].includes(confirmation.toLocaleUpperCase('tr-TR'));

  async function run(task: Action) {
    const client = supabase;
    if (!client || !user || pending.current) return;
    pending.current = true;
    setAction(task);
    setFeedback('');
    let serverDeleted = deleted;
    try {
      switch (task) {
        case 'profile': {
          const { error } = await client.auth.updateUser({ data: { name: name.trim() } });
          if (error) throw error;
          setFeedback('Profilin güncellendi.');
          break;
        }
        case 'export': {
          if (storageError || !photoReady) throw new Error();
          await exportAccountData(JSON.stringify({
            version: 1,
            profile: { name: profileName, email: user.email },
            calendar: { events, saved, active, preferences, headerPhoto: photo },
          }, null, 2));
          break;
        }
        case 'delete': {
          if (!confirmed) return;
          if (!serverDeleted) {
            const { error } = await client.rpc('delete_own_account');
            if (error?.code === 'PT403' || error?.code === '42501') {
              setFeedback('Hesabını silmek için çıkış yapıp yeniden giriş yap, ardından bu ekrana dön.');
              return;
            }
            if (error?.code === 'PGRST202') {
              setFeedback('Hesap silme şu anda kullanılamıyor. Yardım ve destekten bize ulaşabilirsin.');
              return;
            }
            if (error) throw error;
            serverDeleted = true;
            setDeleted(true);
          }
          await removeAccountStorage(user.id);
        }
        // A deleted account and a normal logout both clear the local session.
        // falls through
        case 'logout': {
          const { error } = await client.auth.signOut({ scope: 'local' });
          if (error) throw error;
          break;
        }
      }
    } catch {
      if (serverDeleted) setFeedback('Hesabın silindi. Bu cihazdaki verileri temizlemek ve oturumu kapatmak için Sil işlemini tekrar dene.');
      else if (task === 'export') setFeedback('Dosya oluşturulamadı. Tekrar dene.');
      else setFeedback('İşlem tamamlanamadı. Bağlantını kontrol edip tekrar dene.');
    } finally {
      pending.current = false;
      setAction(undefined);
    }
  }

  const busy = !!action;
  const inputStyle = [styles.input, { color: colors.ink, borderColor: colors.line }];
  return <Screen keyboardAware>
    <Header title="Hesabın" back />
    <Card style={styles.section}>
      <Txt accessibilityRole="header" style={s.sectionTitle}>Profil</Txt>
      <Txt>{user?.email}</Txt>
      <TextInput accessibilityLabel="Görünen ad" value={name} onChangeText={setName} autoComplete="name"
        editable={!busy && !deleted} maxLength={80} style={inputStyle} />
      <Button title="Adı kaydet" icon={Save} secondary onPress={() => void run('profile')}
        disabled={busy || deleted || !name.trim() || name.trim() === profileName} />
    </Card>
    <Card style={styles.section}>
      <Txt accessibilityRole="header" style={s.sectionTitle}>Verilerin</Txt>
      <Txt>Bu cihazdaki takvim, görünüm tercihleri ve varsa başlık fotoğrafını profil bilgilerinle birlikte JSON dosyası olarak alabilirsin.</Txt>
      <Button title="Verilerimi dışa aktar" icon={Download} secondary onPress={() => void run('export')}
        disabled={busy || deleted || !photoReady || storageError} />
    </Card>
    <Card style={styles.section}>
      <Button title="Çıkış yap" icon={LogOut} secondary onPress={() => void run('logout')} disabled={busy || deleted} />
      {!deleteOpen && <Button title="Hesabımı sil" icon={Trash2} secondary onPress={() => setDeleteOpen(true)} disabled={busy} />}
      {deleteOpen && <>
        <Txt accessibilityRole="header" style={s.sectionTitle}>Hesabı kalıcı olarak sil</Txt>
        <Txt>Hesabın, eşitlenen etkinliklerin ve bu cihazdaki The Day takvim verilerin silinir. İşlem kalıcıdır. Devam etmek için SİL yaz.</Txt>
        <Txt>Google Play aboneliklerini Play Store’dan ayrı yönetebilirsin. Hesabını silmeden önce açık bir aboneliğin varsa yenileme durumunu kontrol et.</Txt>
        <Button title="Abonelik yönetimini aç" secondary onPress={() => router.push('/premium')} disabled={busy || deleted} />
        <TextInput accessibilityLabel="Hesap silme onayı" value={confirmation} onChangeText={setConfirmation}
          autoCapitalize="characters" autoCorrect={false} editable={!busy && !deleted} maxLength={3} style={inputStyle} />
        <Button title={action === 'delete' ? 'Siliniyor…' : 'Kalıcı olarak sil'} icon={Trash2}
          onPress={() => void run('delete')} disabled={busy || !confirmed} />
        <Button title="Vazgeç" secondary onPress={() => { setDeleteOpen(false); setConfirmation(''); }} disabled={busy || deleted} />
      </>}
    </Card>
    {!!feedback && <Txt accessibilityRole="alert">{feedback}</Txt>}
  </Screen>;
}

const styles = StyleSheet.create({
  section: { gap: space.md, marginBottom: space.md },
  input: { minHeight: 48, paddingHorizontal: 12, borderWidth: 1, borderRadius: 12, fontFamily: type.regular, fontSize: 16 },
});
