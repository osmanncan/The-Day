import { useRef, useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { Button, Card, Header, Screen, Txt } from '@/shared/ui';
import { space, type } from '@/shared/theme';
import { useAppColors } from '@/state/AppContext';
import { recoveryCallbackUrl, setRememberSession, supabase } from '@/services/supabase/client';

export default function PasswordRecoveryScreen() {
  const colors = useAppColors();
  const [email, setEmail] = useState('');
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const lastRequest = useRef(0);

  const send = async () => {
    if (!supabase || inFlight.current) return;
    const address = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setFeedback('Geçerli bir e-posta adresi gir.');
      return;
    }
    if (Date.now() - lastRequest.current < 60_000) {
      setFeedback('Yeni bir istek göndermek için bir dakika bekle.');
      return;
    }
    inFlight.current = true;
    lastRequest.current = Date.now();
    setBusy(true);
    setFeedback('');
    try {
      await setRememberSession(false);
      const { error } = await supabase.auth.resetPasswordForEmail(address, { redirectTo: recoveryCallbackUrl });
      if (error && error.status !== 429) throw error;
      setFeedback('Bu adresle bir hesap varsa şifre sıfırlama bağlantısı gönderilir. Bağlantıyı bu telefonda aç.');
    } catch {
      setFeedback('İstek şu anda gönderilemedi. Biraz sonra tekrar dene.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  return <Screen keyboardAware>
    <Header title="Şifremi unuttum" back />
    <Card style={styles.card}>
      <Txt>Hesabına bağlı e-posta adresini gir.</Txt>
      <TextInput accessibilityLabel="E-posta" value={email} onChangeText={setEmail} autoComplete="email"
        inputMode="email" autoCapitalize="none" autoCorrect={false} maxLength={254} editable={!busy}
        style={[styles.input, { color: colors.ink, borderColor: colors.line, backgroundColor: colors.background }]} />
      <Button title={busy ? 'Gönderiliyor…' : 'Sıfırlama bağlantısı iste'} disabled={!supabase || busy} onPress={send} />
      {!!feedback && <Txt accessibilityLiveRegion="polite">{feedback}</Txt>}
    </Card>
  </Screen>;
}

const styles = StyleSheet.create({
  card: { gap: space.md },
  input: { borderWidth: 1, borderRadius: 12, minHeight: 50, paddingHorizontal: space.md, fontFamily: type.regular, fontSize: 15 },
});
