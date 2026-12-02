import React, { useEffect } from 'react';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { Lora_400Regular } from '@expo-google-fonts/lora/400Regular';
import { ActivityIndicator, Modal, StyleSheet, View } from 'react-native';
import { IntroExperience } from '@/features/onboarding/IntroExperience';
import { CalendarPhotoProvider } from '@/features/calendar/photo/CalendarPhotoContext';
import { PremiumProvider } from '@/features/premium/PremiumContext';
import { AppProvider, useApp, useAppColors } from '@/state/AppContext';
import { colors } from '@/shared/theme';
import { KeyboardProvider } from '@/shared/keyboard';
import { AuthProvider, useAuth } from '@/state/AuthContext';
import { supabase } from '@/services/supabase/client';
export default function RootLayout() {
  const [loaded, error] = useFonts({ DMSans_400Regular, DMSans_500Medium, DMSans_700Bold, Lora_400Regular });
  if (!loaded && !error) return <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center' }}><ActivityIndicator color={colors.primary} /></View>;
  return <KeyboardProvider><AuthProvider><SessionScope /></AuthProvider></KeyboardProvider>;
}
function SessionScope() {
  const { session, ready, recovering } = useAuth();
  if (!ready) return <View style={styles.loading}><ActivityIndicator color={colors.primary} /></View>;
  const owner = !recovering ? session?.user.id ?? null : null;
  const preview = !supabase && __DEV__;
  const scope = owner ?? (preview ? 'preview' : null);
  return <PremiumProvider key={scope ?? 'signed-out'} owner={owner} demo={preview}>
    <AppProvider scope={scope}>
    <CalendarPhotoProvider scope={scope}>
      <Navigator signedIn={!!session && !recovering} preview={scope === 'preview'} recovering={recovering} />
    </CalendarPhotoProvider>
    </AppProvider>
  </PremiumProvider>;
}
function Navigator({ signedIn, preview, recovering }: { signedIn: boolean; preview: boolean; recovering: boolean }) {
  const { ready, introSeen, completeIntro } = useApp();
  const { session } = useAuth();
  const palette = useAppColors();
  const owner = signedIn ? session?.user.id : undefined;
  const introSeenOnAccount = session?.user.user_metadata.the_day_intro_seen === true;

  useEffect(() => {
    const client = supabase;
    if (!client || !ready || !introSeen || !owner || introSeenOnAccount) return;
    let active = true;
    void client.auth.getSession().then(({ data }) => {
      if (active && data.session?.user.id === owner) {
        return client.auth.updateUser({ data: { the_day_intro_seen: true } });
      }
    }).catch(() => {});
    return () => { active = false; };
  }, [ready, introSeen, owner, introSeenOnAccount]);

  if (!ready) return <View style={styles.loading}><ActivityIndicator color={colors.primary} /></View>;
  const showIntro = !recovering && !introSeen && !(signedIn && introSeenOnAccount);
  const finish = () => {
    completeIntro();
    if (preview) router.push('/account');
  };
  return <>
    <StatusBar style="dark" />
    <View style={styles.navigator} aria-hidden={showIntro} accessibilityElementsHidden={showIntro}
      importantForAccessibility={showIntro ? 'no-hide-descendants' : 'auto'}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.background }, animation: 'slide_from_right' }}>
        <Stack.Protected guard={signedIn || preview}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="design/[id]" />
          <Stack.Screen name="event" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="intro" options={{ animation: 'none' }} />
          <Stack.Screen name="premium" />
          <Stack.Screen name="calendar-photo" />
          <Stack.Screen name="calendar-import" />
          <Stack.Screen name="feedback" />
        </Stack.Protected>
        <Stack.Protected guard={signedIn}><Stack.Screen name="account-settings" /></Stack.Protected>
        <Stack.Protected guard={recovering}><Stack.Screen name="password-update" /></Stack.Protected>
        <Stack.Protected guard={!signedIn && !recovering}>
          <Stack.Screen name="account" />
          <Stack.Screen name="auth-confirm" />
          <Stack.Screen name="auth-recover" />
          <Stack.Screen name="password-recovery" />
        </Stack.Protected>
        <Stack.Screen name="privacy" />
      </Stack>
    </View>
    {showIntro && <Modal visible animationType="none" onRequestClose={finish}>
      <IntroExperience onFinish={finish} />
    </Modal>}
  </>;
}

const styles = StyleSheet.create({
  navigator: { flex: 1 },
  loading: { flex: 1, backgroundColor: colors.background, justifyContent: 'center' },
});
