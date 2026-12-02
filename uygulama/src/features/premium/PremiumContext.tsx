import { createContext, type ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { supabase } from '@/services/supabase/client';
import { buyStorePlan, getStorePrices, restoreStore, storeAvailable } from './store';
import { grantsPremium, maxVerificationAge, parsePremiumVerification, premiumLease, type PlanId, type PremiumVerification,
  type StorePrices, type StoreResult } from './subscription';

type Snapshot = { subscription: PremiumVerification; receiptTime: number; leaseUntil: number };
type Action = 'purchase' | 'restore';
type ActionResult = Exclude<StoreResult, 'submitted'> | 'confirmed' | 'not_found' | 'failed' | 'blocked';

type PremiumContextValue = {
  canUsePremium: boolean;
  hasAccess: () => boolean;
  demo: boolean;
  subscription: PremiumVerification | null;
  verificationError: boolean;
  checking: boolean;
  storeEnabled: boolean;
  pending: boolean;
  busy: Action | null;
  canBuy: boolean;
  loadPrices: () => Promise<StorePrices>;
  buy: (id: PlanId, formattedPrice: string) => Promise<ActionResult>;
  restore: () => Promise<ActionResult>;
  refresh: (force?: boolean) => Promise<Snapshot | null>;
};

const PremiumContext = createContext<PremiumContextValue | null>(null);
const refreshInterval = 5 * 60_000;

export function PremiumProvider({ owner, demo, children }: { owner: string | null; demo: boolean; children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [verificationError, setVerificationError] = useState(false);
  const [checking, setChecking] = useState(!!owner);
  const [clock, setClock] = useState(() => performance.now());
  const [busy, setBusy] = useState<Action | null>(null);
  const [pending, setPending] = useState(false);
  const latest = useRef<Snapshot | null>(null);
  const request = useRef<Promise<Snapshot | null> | null>(null);
  const action = useRef<Action | null>(null);
  const alive = useRef(false);
  const storeEnabled = !!owner && storeAvailable && !!supabase;
  const stillCurrent = useCallback(() => alive.current, []);

  const hasAccess = useCallback(() => demo || !!latest.current && performance.now() < latest.current.leaseUntil, [demo]);
  const refresh = useCallback((force = false): Promise<Snapshot | null> => {
    const client = supabase;
    if (!owner || !client || !alive.current) return Promise.resolve(null);
    if (request.current && !force) return request.current;

    const previous = request.current;
    const run = async (): Promise<Snapshot | null> => {
      if (!alive.current) return null;
      setChecking(true);
      try {
        const session = await client.auth.getSession();
        if (session.data.session?.user.id !== owner) return null;
        const { data, error } = await client.functions.invoke('premium-status', { method: 'POST' });
        if (error) throw error;
        const subscription = parsePremiumVerification(data, owner);
        if (!alive.current) return null;
        const receiptTime = performance.now();
        const next = { subscription, receiptTime, leaseUntil: receiptTime + premiumLease(subscription) };
        latest.current = next;
        setSnapshot(next);
        setClock(receiptTime);
        setVerificationError(false);
        if (grantsPremium(subscription.status)) setPending(false);
        return next;
      } catch {
        if (alive.current) setVerificationError(true);
        return null;
      } finally {
        if (alive.current) setChecking(false);
      }
    };
    const operation = previous ? previous.then(run) : run();
    request.current = operation;
    void operation.then(() => { if (request.current === operation) request.current = null; });
    return operation;
  }, [owner]);

  useEffect(() => {
    alive.current = true;
    void refresh();
    if (!owner) return () => { alive.current = false; };
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') { setClock(performance.now()); void refresh(); }
    });
    const interval = setInterval(() => { if (AppState.currentState === 'active') void refresh(); }, refreshInterval);
    return () => { alive.current = false; subscription.remove(); clearInterval(interval); };
  }, [owner, refresh]);

  useEffect(() => {
    if (!snapshot || snapshot.leaseUntil <= clock) return;
    const timer = setTimeout(() => setClock(performance.now()), Math.max(0, snapshot.leaseUntil - performance.now()) + 1);
    return () => clearTimeout(timer);
  }, [snapshot, clock]);

  const runTransaction = async (mode: Action, purchase?: { id: PlanId; price: string }): Promise<ActionResult> => {
    if (!owner || !storeEnabled || action.current || (mode === 'purchase' && (pending || hasAccess() || !purchase))) return 'blocked';
    action.current = mode;
    setBusy(mode);
    try {
      if (purchase) {
        const verified = await refresh(true);
        if (!verified || !stillCurrent() || hasAccess() || verified.subscription.status === 'past_due') return 'blocked';
      }
      const response = purchase ? await buyStorePlan(owner, purchase.id, purchase.price, stillCurrent) : await restoreStore(owner, stillCurrent);
      if (!alive.current) return 'blocked';
      if (response === 'pending') setPending(true);
      if (response === 'canceled' || response === 'wrong_account' || response === 'pending') return response;

      let verified = await refresh(true);
      if (response === 'submitted' && !hasAccess() && alive.current) {
        await new Promise(resolve => setTimeout(resolve, 1_200));
        verified = await refresh(true);
      }
      if (verified && hasAccess()) return 'confirmed';
      if (mode === 'restore' && verified) setPending(false);
      if (mode === 'purchase' && response === 'submitted') {
        setPending(true);
        return 'pending';
      }
      return response === 'already_owned' ? response : verified ? 'not_found' : 'failed';
    } catch {
      return 'failed';
    } finally {
      action.current = null;
      if (alive.current) setBusy(null);
    }
  };

  const subscription = snapshot?.subscription ?? null;
  const canUsePremium = demo || !!snapshot && clock < snapshot.leaseUntil;
  const canBuy = storeEnabled && !canUsePremium && !pending && !verificationError &&
    !!snapshot && clock - snapshot.receiptTime < maxVerificationAge && subscription?.status !== 'past_due';
  const loadPrices = useCallback(() => owner && storeEnabled ? getStorePrices(owner, stillCurrent) : Promise.resolve({}),
    [owner, stillCurrent, storeEnabled]);

  return <PremiumContext.Provider value={{
    canUsePremium, hasAccess, demo, subscription, verificationError, checking, storeEnabled, pending, busy, canBuy,
    loadPrices, buy: (id, price) => runTransaction('purchase', { id, price }), restore: () => runTransaction('restore'), refresh,
  }}>{children}</PremiumContext.Provider>;
}

export function usePremium() {
  const value = useContext(PremiumContext);
  if (!value) throw new Error('PremiumProvider gerekli');
  return value;
}
