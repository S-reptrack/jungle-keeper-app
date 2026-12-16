export const APPLE_PRODUCT_IDS = [
  "com.sreptrack.app.premium.monthly",
  "com.sreptrack.app.premium.yearly",
] as const;

export interface StoredSubscriptionEntitlement {
  subscribed: boolean;
  product_id: string | null;
  subscription_end: string | null;
  checked_at: string | null;
}

export interface AppleReceiptLine {
  product_id?: string;
  expires_date_ms?: string;
  original_transaction_id?: string;
  transaction_id?: string;
  purchase_date_ms?: string;
  is_trial_period?: string;
  is_in_intro_offer_period?: string;
}

export const isAppleProductId = (productId: string | null | undefined): boolean =>
  Boolean(productId && APPLE_PRODUCT_IDS.includes(productId as (typeof APPLE_PRODUCT_IDS)[number]));

export const isActiveAppleEntitlement = (
  entitlement: StoredSubscriptionEntitlement | null | undefined,
  now = new Date(),
): boolean => {
  if (!entitlement?.subscribed || !isAppleProductId(entitlement.product_id)) return false;

  if (entitlement.subscription_end) {
    const subscriptionEnd = Date.parse(entitlement.subscription_end);
    return Number.isFinite(subscriptionEnd) && subscriptionEnd > now.getTime();
  }

  if (!entitlement.checked_at) return false;
  const checkedAt = Date.parse(entitlement.checked_at);
  return Number.isFinite(checkedAt) && checkedAt > now.getTime() - 24 * 60 * 60 * 1000;
};

export const summarizeAppleReceipts = (receipts: AppleReceiptLine[], nowMs = Date.now()) => {
  const purchases = receipts
    .filter((receipt) => isAppleProductId(receipt.product_id))
    .map((receipt) => ({
      receipt,
      expiryDate: Number.parseInt(receipt.expires_date_ms ?? "", 10),
    }))
    .filter((purchase) => Number.isFinite(purchase.expiryDate));

  const activeSubscription = purchases
    .filter((purchase) => purchase.expiryDate > nowMs)
    .sort((a, b) => b.expiryDate - a.expiryDate)[0]?.receipt ?? null;

  return {
    activeSubscription,
    collection: purchases.map(({ receipt, expiryDate }) => ({
      id: receipt.product_id,
      platform: "ios-appstore",
      purchaseId: receipt.original_transaction_id,
      transactionId: receipt.transaction_id,
      purchaseDate: Number.parseInt(receipt.purchase_date_ms ?? "", 10) || undefined,
      expiryDate,
      isExpired: expiryDate <= nowMs,
      isTrialPeriod: receipt.is_trial_period === "true",
      isIntroPeriod: receipt.is_in_intro_offer_period === "true",
    })),
  };
};
