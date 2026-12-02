import 'react-native-url-polyfill/auto';
import './pkceCrypto';
import { createClient, processLock } from '@supabase/supabase-js';
import { createSessionStorage } from './sessionStorage';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
const projectRef = url?.match(/^https:\/\/([a-z0-9]+)\.supabase\.co\/?$/i)?.[1]?.toLowerCase();
const storageKey = projectRef ? `sb-${projectRef}-auth-token` : null;
const session = storageKey ? createSessionStorage(storageKey) : null;
export const authCallbackUrl = 'theday-portfolio:///auth-confirm';
export const recoveryCallbackUrl = 'theday-portfolio:///auth-recover';

export async function setRememberSession(remember: boolean) {
  await session?.setRememberSession(remember);
}

export const supabase = url && storageKey && session
  && publishableKey && /^sb_publishable_[a-zA-Z0-9_-]+$/.test(publishableKey)
  ? createClient(url, publishableKey, {
    auth: {
      storageKey,
      storage: session.storage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
      flowType: 'pkce',
      lock: processLock,
    },
  })
  : null;
