export const premiumProductId = 'the-day-premium';
export const premiumOfferingId = 'premium';
export const storeManageUrl = 'https://play.google.com/store/account/subscriptions?sku=' + premiumProductId + '&package=com.example.theday';

export const premiumPlans = [
  { id: 'weekly', title: 'Haftalık', period: 'hafta', isoPeriod: 'P1W', targetPrice: 14.99 },
  { id: 'monthly', title: 'Aylık', period: 'ay', isoPeriod: 'P1M', targetPrice: 39.99 },
  { id: 'yearly', title: 'Yıllık', period: 'yıl', isoPeriod: 'P1Y', targetPrice: 239.99 },
] as const;
export type PlanId = (typeof premiumPlans)[number]['id'];

export const premiumStatusLabels = {
  free: 'Ücretsiz plan', active: 'Premium aktif', canceled: 'Yenileme iptal edildi',
  grace: 'Ödeme güncellemesi gerekli', past_due: 'Ödeme bekleniyor',
  expired: 'Premium süresi doldu', revoked: 'Abonelik erişimi kaldırıldı',
} as const;
export type PremiumStatus = keyof typeof premiumStatusLabels;
export type PremiumVerification = {
  userId: string;
  status: PremiumStatus;
  plan: PlanId | null;
  expiresAt: string | null;
  verifiedAt: string;
};
export type StorePrice = { price: number; formatted: string; currency: string };
export type StorePrices = Partial<Record<PlanId, StorePrice>>;
export type StoreResult = 'submitted' | 'canceled' | 'pending' | 'already_owned' | 'wrong_account';

export const maxVerificationAge = 15 * 60_000;
export const grantsPremium = (status: PremiumStatus) => status === 'active' || status === 'canceled' || status === 'grace';

export function parsePremiumVerification(value: unknown, owner: string): PremiumVerification {
  if (!value || typeof value !== 'object') throw new Error('Invalid subscription status');
  const item = value as Partial<PremiumVerification>;
  if (item.userId !== owner || !item.status || !Object.hasOwn(premiumStatusLabels, item.status)
    || (item.plan !== null && !premiumPlans.some(plan => plan.id === item.plan))
    || typeof item.verifiedAt !== 'string' || !Number.isFinite(Date.parse(item.verifiedAt))
    || (item.expiresAt !== null && (typeof item.expiresAt !== 'string' || !Number.isFinite(Date.parse(item.expiresAt))))
    || (grantsPremium(item.status) && (!item.plan || !item.expiresAt))) throw new Error('Invalid subscription status');
  return item as PremiumVerification;
}

export function premiumLease(verification: PremiumVerification) {
  if (!grantsPremium(verification.status) || !verification.expiresAt) return 0;
  return Math.max(0, Math.min(maxVerificationAge, Date.parse(verification.expiresAt) - Date.parse(verification.verifiedAt)));
}
