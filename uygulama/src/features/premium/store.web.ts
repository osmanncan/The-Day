import type { PlanId, StorePrices, StoreResult } from './subscription';

export const storeAvailable = false;

export async function getStorePrices(_owner: string, _stillCurrent: () => boolean): Promise<StorePrices> {
  return {};
}
export async function buyStorePlan(_owner: string, _plan: PlanId, _price: string, _stillCurrent: () => boolean): Promise<StoreResult> {
  throw new Error('Store unavailable');
}
export async function restoreStore(_owner: string, _stillCurrent: () => boolean): Promise<StoreResult> {
  throw new Error('Store unavailable');
}
