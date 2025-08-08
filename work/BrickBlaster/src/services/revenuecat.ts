import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

const isExpoGo = Constants.appOwnership === 'expo';
type PurchasesModule = typeof import('react-native-purchases');
let Purchases: PurchasesModule | null = null;
try {
  if (!isExpoGo) {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    Purchases = require('react-native-purchases');
  }
} catch {
  Purchases = null;
}

const STORAGE_KEY = 'brickblaster.proEntitled';

export function initializeRevenueCat() {
  const apiKey = Constants.expoConfig?.extra?.REVENUECAT_API_KEY as string | undefined;
  if (!apiKey) return;
  if (Purchases) {
    Purchases.configure({ apiKey });
  }
}

export async function isProEntitled(): Promise<boolean> {
  const cached = await AsyncStorage.getItem(STORAGE_KEY);
  if (cached === 'true') return true;
  try {
    if (!Purchases) return false;
    const customerInfo = await Purchases.getCustomerInfo();
    const entitlementId = Constants.expoConfig?.extra?.IOS_ENTITLEMENT as string | undefined;
    const active = entitlementId && customerInfo.entitlements.active[entitlementId];
    const entitled = !!active;
    await AsyncStorage.setItem(STORAGE_KEY, entitled ? 'true' : 'false');
    return entitled;
  } catch {
    return false;
  }
}

export async function getOfferings(): Promise<{ priceString: string | null; pkg: any | null }> {
  try {
    if (!Purchases) return { priceString: null, pkg: null };
    const offerings = await Purchases.getOfferings();
    const current = offerings.current;
    const pkg = current?.availablePackages?.[0] ?? null;
    return { priceString: pkg?.product.priceString ?? null, pkg };
  } catch {
    return { priceString: null, pkg: null };
  }
}

export async function purchaseNoAds(): Promise<void> {
  if (!Purchases) throw new Error('Purchases not available in Expo Go. Use a dev build.');
  const { pkg } = await getOfferings();
  if (!pkg) throw new Error('No package available');
  const { customerInfo } = await Purchases.purchasePackage(pkg);
  const entitlementId = Constants.expoConfig?.extra?.IOS_ENTITLEMENT as string | undefined;
  const active = entitlementId && customerInfo.entitlements.active[entitlementId];
  const entitled = !!active;
  await AsyncStorage.setItem(STORAGE_KEY, entitled ? 'true' : 'false');
}

export async function restorePurchases(): Promise<boolean> {
  if (!Purchases) return false;
  const info = await Purchases.restorePurchases();
  const entitlementId = Constants.expoConfig?.extra?.IOS_ENTITLEMENT as string | undefined;
  const active = entitlementId && info.entitlements.active[entitlementId];
  const entitled = !!active;
  await AsyncStorage.setItem(STORAGE_KEY, entitled ? 'true' : 'false');
  return entitled;
}

