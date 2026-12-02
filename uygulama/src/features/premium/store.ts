import { isRunningInExpoGo } from 'expo';
import { NativeModules, Platform } from 'react-native';
import type { SubscriptionOption } from 'react-native-purchases';
import { premiumOfferingId, premiumPlans, premiumProductId, type PlanId, type StorePrices, type StoreResult } from './subscription';

const publicKey = process.env.EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY?.trim();

export const storeAvailable = Platform.OS === 'android' && !isRunningInExpoGo() &&
  typeof publicKey === 'string' && /^goog_[a-zA-Z0-9_]+$/.test(publicKey) && !!NativeModules.RNPurchases;

type StoreModule = typeof import('react-native-purchases');
type StoreSdk = StoreModule['default'];
let tail = Promise.resolve();

function withStoreAccount<T>(userId: string, stillCurrent: () => boolean, action: (store: StoreModule) => Promise<T>) {
  const next = tail.then(async () => {
    if (!storeAvailable || !publicKey || !stillCurrent()) throw new Error('Store unavailable');
    const store = await import('react-native-purchases');
    const sdk = store.default;
    if (!stillCurrent()) throw new Error('Account changed');
    if (!await sdk.isConfigured()) sdk.configure({
      apiKey: publicKey, appUserID: userId, deviceIdentifierCollectionMode: sdk.DEVICE_IDENTIFIER_COLLECTION_MODE.MANUAL_ONLY,
    });
    if (await sdk.getAppUserID() !== userId) await sdk.logIn(userId);
    if (!stillCurrent() || await sdk.getAppUserID() !== userId || !stillCurrent()) throw new Error('Account changed');
    return action(store);
  });
  tail = next.then(() => {}, () => {});
  return next;
}

async function options({ default: sdk, RECURRENCE_MODE }: StoreModule) {
  const offering = (await sdk.getOfferings()).all[premiumOfferingId];
  const available = new Map<PlanId, SubscriptionOption>();
  for (const plan of premiumPlans) {
    const sku = premiumProductId + ':' + plan.id;
    const storePackage = offering?.availablePackages.find(item => item.product.identifier === sku);
    const base = storePackage?.product.subscriptionOptions?.find(option => option.isBasePlan && option.id === plan.id && option.storeProductId === sku);
    if (base && !base.isPrepaid && !base.installmentsInfo && base.pricingPhases.length === 1 &&
      base.fullPricePhase?.billingPeriod.iso8601 === plan.isoPeriod &&
      base.fullPricePhase.recurrenceMode === RECURRENCE_MODE.INFINITE_RECURRING &&
      Number.isSafeInteger(base.fullPricePhase.price.amountMicros) && base.fullPricePhase.price.amountMicros > 0 &&
      base.fullPricePhase.price.formatted.trim() && /^[A-Z]{3}$/.test(base.fullPricePhase.price.currencyCode)) {
      available.set(plan.id, base);
    }
  }
  return available;
}

export function getStorePrices(userId: string, stillCurrent: () => boolean) {
  return withStoreAccount(userId, stillCurrent, async store => {
    const result: StorePrices = {};
    for (const [id, option] of await options(store)) {
      const price = option.fullPricePhase?.price;
      if (price) result[id] = { price: price.amountMicros / 1_000_000, formatted: price.formatted, currency: price.currencyCode };
    }
    return result;
  });
}

async function purchaseResult(sdk: StoreSdk, action: () => Promise<unknown>): Promise<StoreResult> {
  try {
    await action();
    return 'submitted';
  } catch (error) {
    const code = (error as { code?: unknown } | undefined)?.code;
    if (code === sdk.PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) return 'canceled';
    if (code === sdk.PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR) return 'pending';
    if (code === sdk.PURCHASES_ERROR_CODE.PRODUCT_ALREADY_PURCHASED_ERROR) return 'already_owned';
    if (code === sdk.PURCHASES_ERROR_CODE.RECEIPT_ALREADY_IN_USE_ERROR || code === sdk.PURCHASES_ERROR_CODE.RECEIPT_IN_USE_BY_OTHER_SUBSCRIBER_ERROR) return 'wrong_account';
    throw error;
  }
}

export function buyStorePlan(userId: string, plan: PlanId, displayedPrice: string, stillCurrent: () => boolean) {
  return withStoreAccount(userId, stillCurrent, async store => {
    const option = (await options(store)).get(plan);
    if (!option || option.fullPricePhase?.price.formatted !== displayedPrice || !stillCurrent()) {
      throw new Error('Store offer changed');
    }
    return purchaseResult(store.default, () => store.default.purchaseSubscriptionOption(option));
  });
}

export function restoreStore(userId: string, stillCurrent: () => boolean) {
  return withStoreAccount(userId, stillCurrent, ({ default: sdk }) => purchaseResult(sdk, () => sdk.restorePurchases()));
}
