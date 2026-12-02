const productId = 'the-day-premium';
const planIds = ['weekly', 'monthly', 'yearly'] as const;
type PlanId = (typeof planIds)[number];
type Status = 'free' | 'active' | 'canceled' | 'grace' | 'past_due' | 'expired' | 'revoked';

const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};

const epoch = (value: unknown) => typeof value === 'string' ? Date.parse(value) : NaN;
const iso = (value: number) => Number.isFinite(value) ? new Date(value).toISOString() : null;
const planId = (value: unknown) => planIds.find(plan => plan === value) ?? null;

export function subscriptionStatus(payload: unknown, userId: string, sandboxUser: boolean, now: number) {
  const subscriber = record(record(payload).subscriber);
  if (subscriber.original_app_user_id !== userId) throw new Error('Unexpected customer identity');

  const entitlement = record(record(subscriber.entitlements).premium);
  const subscription = record(record(subscriber.subscriptions)[productId]);
  const verifiedAt = new Date(now).toISOString();
  const verified = (status: Status, plan: PlanId | null = null, expires = NaN) => ({
    userId, status, plan, expiresAt: iso(expires), verifiedAt,
  });

  const storedPlan = subscription.product_plan_identifier;
  const plan = planId(storedPlan ?? entitlement.product_plan_identifier);
  if (subscription.store !== 'play_store' || !plan ||
    (subscription.is_sandbox !== false && !(sandboxUser && subscription.is_sandbox === true))) return verified('free');

  const entitledPlan = entitlement.product_plan_identifier;
  const matchesEntitlement = entitlement.product_identifier === productId && (entitledPlan == null || plan === entitledPlan);
  const expiry = epoch(subscription.expires_date);
  const entitlementExpiry = epoch(entitlement.expires_date);
  const grace = epoch(subscription.grace_period_expires_date);
  const checkedExpiry = Math.min(expiry, entitlementExpiry);

  if (Number.isFinite(epoch(subscription.refunded_at)) && (!matchesEntitlement || !(checkedExpiry > now))) {
    return verified('revoked', plan, expiry);
  }
  if (Number.isFinite(epoch(subscription.billing_issues_detected_at))) {
    if (matchesEntitlement && grace > now) return verified('grace', plan, grace);
    if (!matchesEntitlement || !(checkedExpiry > now)) return verified('past_due', plan, expiry);
  }
  if (!matchesEntitlement || !(checkedExpiry > now)) return verified('expired', plan, expiry);
  const status = Number.isFinite(epoch(subscription.unsubscribe_detected_at)) ? 'canceled' : 'active';
  return verified(status, plan, checkedExpiry);
}
