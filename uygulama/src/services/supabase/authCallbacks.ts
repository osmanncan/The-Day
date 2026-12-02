import { supabase } from './client';

const codePattern = /^[a-zA-Z0-9_-]{16,160}$/;
let lastExchange: { code: string; promise: Promise<void> } | undefined;

export function validAuthCode(code: unknown): string | null {
  return typeof code === 'string' && codePattern.test(code) ? code : null;
}

export function exchangeAuthCode(code: string): Promise<void> {
  if (lastExchange?.code === code) return lastExchange.promise;
  if (!supabase) return Promise.reject(new Error('Auth is not configured.'));
  const promise = supabase.auth.exchangeCodeForSession(code).then(({ data, error }) => {
    if (error || !data.session) throw new Error('Could not exchange auth code.');
  });
  // Both the browser session and Expo Router can receive the same single-use code.
  lastExchange = { code, promise };
  return promise;
}
