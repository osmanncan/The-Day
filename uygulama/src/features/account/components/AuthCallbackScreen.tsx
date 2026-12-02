import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, Header, Screen, Txt } from '@/shared/ui';
import { space } from '@/shared/theme';
import { exchangeAuthCode, validAuthCode } from '@/services/supabase/authCallbacks';
import { setRememberSession, supabase } from '@/services/supabase/client';

export function AuthCallbackScreen({ recovery = false }: { recovery?: boolean }) {
  const { code } = useLocalSearchParams<{ code?: string }>();
  const authCode = validAuthCode(code);
  const [failedCode, setFailedCode] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase || !authCode) return;
    let active = true;
    const finish = async () => {
      if (recovery) await setRememberSession(false);
      await exchangeAuthCode(authCode);
    };
    void finish().catch(() => { if (active) setFailedCode(authCode); });
    return () => { active = false; };
  }, [authCode, recovery]);

  const loading = !!supabase && !!authCode && failedCode !== authCode;
  return <Screen>
    <Header title={recovery ? 'Şifre sıfırlama' : 'Hesap doğrulaması'} />
    <Card style={{ gap: space.md }}>
      {loading ? <Txt accessibilityLiveRegion="polite">Bağlantı doğrulanıyor…</Txt> : <>
        <Txt>{recovery ? 'Bağlantı geçersiz, süresi dolmuş veya başka bir cihazda oluşturulmuş olabilir.'
          : 'Oturum açılamadı. Giriş ekranına dönüp tekrar deneyebilirsin.'}</Txt>
        {recovery && <Button title="Yeni bağlantı iste" onPress={() => router.replace('/password-recovery')} />}
        <Button title="Girişe dön" secondary={recovery} onPress={() => router.replace('/account')} />
      </>}
    </Card>
  </Screen>;
}
