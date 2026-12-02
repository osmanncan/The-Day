import { openAuthSessionAsync } from 'expo-web-browser';
import { exchangeAuthCode, validAuthCode } from './authCallbacks';
import { authCallbackUrl, setRememberSession, supabase } from './client';

export async function signInWithGoogle(remember: boolean) {
  if (!supabase) throw new Error('Auth is not configured.');
  await setRememberSession(remember);
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: authCallbackUrl, skipBrowserRedirect: true, queryParams: { prompt: 'select_account' } },
  });
  if (error || !data.url) throw new Error('Could not start Google sign-in.');

  const result = await openAuthSessionAsync(data.url, authCallbackUrl);
  if (result.type !== 'success') return;

  const callback = new URL(result.url);
  const expected = new URL(authCallbackUrl);
  const codes = callback.searchParams.getAll('code');
  const code = codes.length === 1 && validAuthCode(codes[0]);
  if (callback.protocol !== expected.protocol || callback.host !== expected.host || callback.pathname !== expected.pathname
    || callback.searchParams.has('error') || callback.searchParams.has('error_code') || !code) {
    throw new Error('Invalid authentication callback.');
  }
  await exchangeAuthCode(code);
}
