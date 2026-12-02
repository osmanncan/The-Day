import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AppState, Platform } from 'react-native';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/services/supabase/client';

type AuthState = { session: Session | null; ready: boolean; recovering: boolean };
const AuthContext = createContext<AuthState>({ session: null, ready: false, recovering: false });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ session: null, ready: !supabase, recovering: false });
  useEffect(() => {
    const client = supabase;
    if (!client) return;
    const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
      setState(current => ({ session, ready: true, recovering: !!session && (event === 'PASSWORD_RECOVERY' || current.recovering) }));
    });
    if (Platform.OS === 'web') return () => subscription.unsubscribe();
    const update = (status?: string | null) => {
      if (status === 'active') void client.auth.startAutoRefresh();
      else void client.auth.stopAutoRefresh();
    };
    update(AppState.currentState);
    const lifecycle = AppState.addEventListener('change', update);
    return () => {
      lifecycle.remove();
      subscription.unsubscribe();
      void client.auth.stopAutoRefresh();
    };
  }, []);
  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
