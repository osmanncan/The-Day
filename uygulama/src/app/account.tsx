import { useAppColors } from '@/state/AppContext';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Check, LockKeyhole, Mail } from 'lucide-react-native';
import { Button, Card, Header, Screen, Txt } from '@/shared/ui';
import { SettingsChoice, SettingsRow, settingsStyles as ss } from '@/features/settings/components/SettingsUI';
import { type AppColors, space, type } from '@/shared/theme';
import { authCallbackUrl, setRememberSession, supabase } from '@/services/supabase/client';
import { signInWithGoogle } from '@/services/supabase/googleSignIn';
import { validateNewPassword } from '@/services/supabase/password';
import googleLogo from '../../assets/google-sign-in.png';

export default function AccountScreen() {
  const colors = useAppColors();
  const styles = createStyles(colors);
  const [register, setRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const pending = useRef(false);
  const lastLinkAt = useRef(0);

  const run = async (action: () => Promise<void>, message: string) => {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setFeedback('');
    try { await action(); }
    catch { setFeedback(message); }
    finally { pending.current = false; setBusy(false); }
  };

  const submit = () => {
    if (!supabase) return;
    const address = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setFeedback('Geçerli bir e-posta adresi gir.');
      return;
    }
    const passwordError = register ? validateNewPassword(password) : password ? null : 'Şifreni gir.';
    if (passwordError) {
      setFeedback(passwordError);
      return;
    }
    const client = supabase;
    void run(async () => {
      await setRememberSession(remember);
      if (register) {
        const { data, error } = await client.auth.signUp({
          email: address, password,
          options: { data: { name: name.trim() }, emailRedirectTo: authCallbackUrl },
        });
        if (error) throw error;
        if (!data.session) {
          lastLinkAt.current = Date.now();
          setEmail(address);
          setPassword('');
          setConfirming(true);
        }
      } else {
        const { error } = await client.auth.signInWithPassword({ email: address, password });
        if (error?.code === 'email_not_confirmed') {
          setEmail(address);
          setPassword('');
          setConfirming(true);
        } else if (error) throw error;
      }
    }, register ? 'Kayıt işlemi tamamlanamadı. Biraz sonra tekrar dene.' : 'Giriş yapılamadı. E-posta adresini ve şifreni kontrol et.');
  };

  const resend = () => {
    const client = supabase;
    if (!client) return;
    if (Date.now() - lastLinkAt.current < 60_000) {
      setFeedback('Yeni bir bağlantı istemek için bir dakika bekle.');
      return;
    }
    void run(async () => {
      const { error } = await client.auth.resend({
        email, type: 'signup', options: { emailRedirectTo: authCallbackUrl },
      });
      if (error) throw error;
      lastLinkAt.current = Date.now();
      setFeedback('Yeni doğrulama bağlantısı gönderildi.');
    }, 'Bağlantı gönderilemedi. Biraz sonra tekrar dene.');
  };

  if (supabase) return <Screen keyboardAware>
    <Header title={confirming ? 'E-postanı doğrula' : 'The Day'} subtitle="HESAP" />
    {!confirming && <View style={[ss.choices, styles.tabs]}>
      <SettingsChoice title="Giriş yap" selected={!register} onPress={() => { if (!pending.current) { setRegister(false); setFeedback(''); } }} />
      <SettingsChoice title="Kayıt ol" selected={register} onPress={() => { if (!pending.current) { setRegister(true); setFeedback(''); } }} />
    </View>}
    <Card style={styles.form}>
      {confirming ? <>
        <Txt>{email} adresine gelen doğrulama bağlantısını aç. Ardından The Day’e dönüp giriş yapabilirsin.</Txt>
        <Button title="Yeni bağlantı iste" secondary disabled={busy} onPress={resend} />
        <Button title="Girişe dön" disabled={busy} onPress={() => { setConfirming(false); setRegister(false); setFeedback(''); }} />
      </> : <>
        {register && <View><Txt style={styles.label}>Adın</Txt>
          <TextInput accessibilityLabel="Adın" value={name} onChangeText={setName} autoComplete="name" maxLength={80} editable={!busy} style={styles.input} />
        </View>}
        <View><Txt style={styles.label}>E-posta</Txt>
          <TextInput accessibilityLabel="E-posta" value={email} onChangeText={setEmail} autoComplete="email"
            inputMode="email" autoCapitalize="none" autoCorrect={false} maxLength={254} editable={!busy} style={styles.input} />
        </View>
        <View><Txt style={styles.label}>Şifre</Txt>
          <TextInput accessibilityLabel="Şifre" value={password} onChangeText={setPassword} secureTextEntry
            autoComplete={register ? 'new-password' : 'current-password'} editable={!busy} style={styles.input} />
        </View>
        {Platform.OS !== 'web' && <Pressable accessibilityRole="checkbox" accessibilityLabel="Beni hatırla"
          accessibilityHint="Uygulamayı yeniden açtığında oturum açık kalır."
          accessibilityState={{ checked: remember, disabled: busy }} disabled={busy}
          onPress={() => setRemember(value => !value)} style={styles.remember}>
          <View style={[styles.checkbox, remember && styles.checkboxSelected]}>
            {remember && <Check size={15} strokeWidth={2.5} color="#fff" />}
          </View>
          <Txt style={styles.rememberLabel}>Beni hatırla</Txt>
        </Pressable>}
        <Button title={busy ? 'Lütfen bekle…' : register ? 'Hesap oluştur' : 'Giriş yap'} disabled={busy} onPress={submit} />
        {!register && <Pressable accessibilityRole="link" disabled={busy}
          onPress={() => router.push('/password-recovery')} style={styles.recoveryLink}>
          <Txt style={{ color: colors.primary, fontFamily: type.medium }}>Şifremi unuttum</Txt>
        </Pressable>}
        {Platform.OS !== 'web' && <Pressable accessibilityRole="button" accessibilityState={{ disabled: busy }} disabled={busy}
          onPress={() => run(() => signInWithGoogle(remember), 'Google ile giriş tamamlanamadı. Tekrar deneyebilirsin.')}
          style={({ pressed }) => [styles.googleButton, (busy || pressed) && styles.googleFaded]}>
          <Image source={googleLogo} accessible={false} style={styles.googleLogo} />
          <Txt style={styles.googleLabel}>Google ile devam et</Txt>
        </Pressable>}
        <Pressable accessibilityRole="link" disabled={busy}
          onPress={() => router.push({ pathname: '/privacy', params: { document: 'kvkk' } })} style={styles.recoveryLink}>
          <Txt style={{ color: colors.primary, fontFamily: type.medium }}>KVKK aydınlatma metni</Txt>
        </Pressable>
      </>}
      {!!feedback && <Txt accessibilityLiveRegion="polite" style={ss.description}>{feedback}</Txt>}
    </Card>
  </Screen>;

  if (!__DEV__) return <Screen>
    <Header title="The Day" subtitle="HESAP" />
    <Txt>Hesap hizmeti bu derlemede yapılandırılmamış.</Txt>
  </Screen>;

  return <Screen>
    <Header title="Sana ait bir alan." subtitle="HESAP · DEMO" back />
    <Txt style={ss.description}>Hesap deneyiminin önizlemesi. Bu ekran bilgi toplamaz ve oturum açmaz.</Txt>
    <View style={[ss.choices, styles.tabs]}><SettingsChoice title="Giriş yap" selected={!register} onPress={() => setRegister(false)} /><SettingsChoice title="Kayıt ol" selected={register} onPress={() => setRegister(true)} /></View>
    <Card style={styles.form}>
      {register && <View><Txt style={styles.label}>Adın</Txt><TextInput editable={false} accessibilityLabel="Adın, demo alanı" placeholder="Ad Soyad" placeholderTextColor="#62695E" style={styles.input} /></View>}
      <View><Txt style={styles.label}>E-posta</Txt><TextInput editable={false} accessibilityLabel="E-posta, demo alanı" placeholder="ornek@eposta.com" placeholderTextColor="#62695E" style={styles.input} /></View>
      <View><Txt style={styles.label}>Şifre</Txt><TextInput editable={false} secureTextEntry accessibilityLabel="Şifre, demo alanı" placeholder="Şifre alanı" placeholderTextColor="#62695E" style={styles.input} /></View>
      <View accessibilityRole="button" accessibilityState={{ disabled: true }} style={styles.inactive}><LockKeyhole size={18} color={colors.primary} /><Txt style={styles.inactiveText}>{register ? 'Hesap oluştur' : 'Giriş yap'} · Henüz etkin değil</Txt></View>
      <Txt style={ss.description}>Gerçek kayıt, giriş ve şifre kurtarma son aşamada bağlanacak.</Txt>
    </Card>
    <View style={styles.providers}><SettingsRow icon={Mail} title="Google ile devam et" value="Henüz etkin değil" /></View>
    <Txt style={ss.description}>Yayınlanan uygulamada hesap gerekecek. Buradaki demo görünümü gerçek bir hesap veya Premium yetkisi oluşturmaz.</Txt>
  </Screen>;
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  tabs: { marginVertical: space.xl }, form: { gap: space.lg },
  label: { fontFamily: type.medium, fontSize: 14, marginBottom: space.sm },
  input: { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.line, borderRadius: 12, minHeight: 50, paddingHorizontal: space.md, fontFamily: type.regular, fontSize: 15, color: colors.ink },
  inactive: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.soft, minHeight: 54, padding: space.md, borderRadius: 14 },
  inactiveText: { flex: 1, color: colors.primary, fontFamily: type.medium },
  providers: { marginVertical: space.xl },
  remember: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: space.sm },
  checkbox: { width: 22, height: 22, borderWidth: 1.5, borderRadius: 6, borderColor: colors.primary,
    alignItems: 'center', justifyContent: 'center' },
  checkboxSelected: { backgroundColor: colors.primary },
  rememberLabel: { flexShrink: 1, fontFamily: type.medium },
  googleButton: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, paddingHorizontal: 12, paddingVertical: space.sm, borderRadius: 12,
    backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#747775' },
  googleFaded: { opacity: 0.6 },
  googleLogo: { width: 18, height: 18 },
  googleLabel: { color: '#1F1F1F', flexShrink: 1, fontFamily: type.medium },
  recoveryLink: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
});
