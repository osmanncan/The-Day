import { useRef, useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { Button, Card, Header, Screen, Txt } from '@/shared/ui';
import { space, type } from '@/shared/theme';
import { useAppColors } from '@/state/AppContext';
import { useAuth } from '@/state/AuthContext';
import { supabase } from '@/services/supabase/client';
import { validateNewPassword } from '@/services/supabase/password';

export default function PasswordUpdateScreen() {
  const colors = useAppColors();
  const { recovering } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [updated, setUpdated] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false);

  const submit = async (cancel: boolean) => {
    const client = supabase;
    if (!client || !recovering || inFlight.current) return;
    if (!cancel && !updated) {
      const validation = validateNewPassword(password) ?? (password !== confirmation ? 'Şifreler eşleşmiyor.' : null);
      if (validation) { setError(validation); return; }
    }
    inFlight.current = true;
    setBusy(true);
    setError('');
    let saved = updated;
    try {
      if (!cancel && !saved) {
        const { error } = await client.auth.updateUser({ password });
        if (error) {
          setError(error.code === 'same_password' ? 'Önceki şifrenden farklı bir şifre seç.'
            : 'Şifre güncellenemedi. Bağlantın sona erdiyse yeni bir sıfırlama iste.');
          return;
        }
        saved = true;
        setUpdated(true);
        setPassword('');
        setConfirmation('');
      }
      const { error } = await client.auth.signOut({ scope: saved ? 'global' : 'local' });
      if (error) throw error;
    } catch {
      setError(saved ? 'Şifre güncellendi. Oturumu kapatmak için tekrar dene.' : 'İşlem tamamlanamadı. Tekrar dene.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };
  const inputStyle = [styles.input, { color: colors.ink, borderColor: colors.line, backgroundColor: colors.background }];

  return <Screen keyboardAware>
    <Header title="Yeni şifreni seç" />
    <Card style={styles.card}>
      {updated ? <Txt>Şifren güncellendi. Yeni şifrenle tekrar giriş yapabilirsin.</Txt> : <>
        <Txt>En az 8 karakter kullan.</Txt>
        <TextInput accessibilityLabel="Yeni şifre" placeholder="Yeni şifre" placeholderTextColor={colors.muted}
          value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" editable={!busy} style={inputStyle} />
        <TextInput accessibilityLabel="Yeni şifreyi tekrar gir" placeholder="Yeni şifreyi tekrar gir" placeholderTextColor={colors.muted}
          value={confirmation} onChangeText={setConfirmation} secureTextEntry autoComplete="new-password" editable={!busy} style={inputStyle} />
      </>}
      <Button title={updated ? 'Girişe dön' : 'Şifreyi kaydet ve girişe dön'} disabled={busy} onPress={() => submit(false)} />
      {!updated && <Button title="Vazgeç" secondary disabled={busy} onPress={() => submit(true)} />}
      {!!error && <Txt accessibilityRole="alert" style={{ color: colors.danger }}>{error}</Txt>}
    </Card>
  </Screen>;
}

const styles = StyleSheet.create({
  card: { gap: space.md },
  input: { borderWidth: 1, borderRadius: 12, minHeight: 50, paddingHorizontal: space.md, fontFamily: type.regular, fontSize: 15 },
});
