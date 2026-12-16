/**
 * Service Apple In-App Purchase pour iOS natif
 *
 * Le plugin transmet chaque reçu à notre serveur. C'est le résultat vérifié
 * auprès d'Apple qui enregistre les droits Premium dans la base.
 */

import { supabase } from "@/integrations/supabase/client";

export const APPLE_PRODUCT_IDS = {
  monthly: "com.sreptrack.app.premium.monthly",
  yearly: "com.sreptrack.app.premium.yearly",
};

export interface AppleProduct {
  id: string;
  title: string;
  description: string;
  price: string;
  priceAmount: number;
  currency: string;
}

export interface ApplePurchaseResult {
  success: boolean;
  transactionId?: string;
  error?: string;
}

const getStore = (): any => {
  const win = window as any;
  return win?.CdvPurchase?.store;
};

const getCdvPurchase = (): any => {
  const win = window as any;
  return win?.CdvPurchase;
};

export const isAppleIAPAvailable = (): boolean => {
  return !!getStore();
};

let initializationPromise: Promise<void> | null = null;
let receiptVerifiedHandler: (() => void) | null = null;

const installReceiptValidator = (store: any, CdvPurchase: any) => {
  store.validator = (body: any, callback: (payload: any) => void) => {
    void (async () => {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        const accessToken = sessionData.session?.access_token;
        if (!accessToken) {
          callback({
            ok: false,
            code: CdvPurchase.ErrorCode.CLIENT_INVALID,
            message: "Sign in before validating an Apple receipt",
            data: { latest_receipt: false },
          });
          return;
        }

        const { data, error } = await supabase.functions.invoke("validate-apple-receipt", {
          body,
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        if (error || !data?.ok) {
          callback({
            ok: false,
            code: data?.code ?? CdvPurchase.ErrorCode.VERIFICATION_FAILED,
            message: "Apple receipt validation is temporarily unavailable",
            data: data?.data ?? { latest_receipt: false },
          });
          return;
        }

        callback(data);
      } catch {
        callback({
          ok: false,
          code: CdvPurchase.ErrorCode.COMMUNICATION,
          message: "Apple receipt validation is temporarily unavailable",
          data: { latest_receipt: false },
        });
      }
    })();
  };
};

export const initializeAppleIAP = (onReceiptVerified?: () => void): Promise<void> => {
  if (onReceiptVerified) receiptVerifiedHandler = onReceiptVerified;
  if (initializationPromise) return initializationPromise;

  const store = getStore();
  const CdvPurchase = getCdvPurchase();

  if (!store || !CdvPurchase) {
    console.warn("[Apple IAP] Plugin not available - running on web?");
    return Promise.resolve();
  }

  initializationPromise = (async () => {
    installReceiptValidator(store, CdvPurchase);

    store.register([
      {
        id: APPLE_PRODUCT_IDS.monthly,
        type: CdvPurchase.ProductType.PAID_SUBSCRIPTION,
        platform: CdvPurchase.Platform.APPLE_APPSTORE,
      },
      {
        id: APPLE_PRODUCT_IDS.yearly,
        type: CdvPurchase.ProductType.PAID_SUBSCRIPTION,
        platform: CdvPurchase.Platform.APPLE_APPSTORE,
      },
    ]);

    store.when()
      .approved((transaction: any) => transaction.verify())
      .verified((receipt: any) => {
        void receipt.finish()
          .catch(() => undefined)
          .then(() => receiptVerifiedHandler?.());
      });

    await store.initialize([{
      platform: CdvPurchase.Platform.APPLE_APPSTORE,
      options: { needAppReceipt: true },
    }]);
    console.log("[Apple IAP] Store initialized successfully");
  })().catch((error) => {
    initializationPromise = null;
    console.error("[Apple IAP] Failed to initialize:", error);
    throw error;
  });

  return initializationPromise;
};

export const verifyAppleReceipts = (): void => {
  const store = getStore();
  const CdvPurchase = getCdvPurchase();
  if (!store || !CdvPurchase) return;

  for (const receipt of store.receipts ?? []) {
    if (receipt.platform === CdvPurchase.Platform.APPLE_APPSTORE) {
      void receipt.verify();
    }
  }
};

export const getAppleProducts = async (): Promise<AppleProduct[]> => {
  const store = getStore();
  const CdvPurchase = getCdvPurchase();

  if (!store || !CdvPurchase) return [];

  try {
    const products: AppleProduct[] = [];

    for (const [, productId] of Object.entries(APPLE_PRODUCT_IDS)) {
      const product = store.get(productId, CdvPurchase.Platform.APPLE_APPSTORE);
      if (product) {
        const offer = product.getOffer();
        products.push({
          id: product.id,
          title: product.title,
          description: product.description,
          price: offer?.pricingPhases?.[0]?.price || "",
          priceAmount: offer?.pricingPhases?.[0]?.priceMicros
            ? offer.pricingPhases[0].priceMicros / 1_000_000
            : 0,
          currency: offer?.pricingPhases?.[0]?.currency || "EUR",
        });
      }
    }

    return products;
  } catch (error) {
    console.error("[Apple IAP] Failed to get products:", error);
    return [];
  }
};

export const purchaseAppleProduct = async (
  productId: string
): Promise<ApplePurchaseResult> => {
  const store = getStore();
  const CdvPurchase = getCdvPurchase();

  if (!store || !CdvPurchase) {
    return { success: false, error: "IAP plugin not available" };
  }

  try {
    const offer = store.get(productId, CdvPurchase.Platform.APPLE_APPSTORE)?.getOffer();
    if (!offer) {
      return { success: false, error: "Product not found" };
    }

    const result = await store.order(offer);

    if (result && result.isError) {
      return { success: false, error: result.message || "Purchase failed" };
    }

    console.log("[Apple IAP] Purchase initiated successfully");
    return { success: true };
  } catch (error) {
    console.error("[Apple IAP] Purchase error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

export const restoreApplePurchases = async (): Promise<boolean> => {
  const store = getStore();
  if (!store) return false;

  try {
    await store.restorePurchases();
    verifyAppleReceipts();
    console.log("[Apple IAP] Purchases restored");
    return true;
  } catch (error) {
    console.error("[Apple IAP] Restore failed:", error);
    return false;
  }
};

export const checkAppleSubscriptionStatus = async (): Promise<{
  subscribed: boolean;
  productId?: string;
}> => {
  const store = getStore();
  const CdvPurchase = getCdvPurchase();

  if (!store || !CdvPurchase) return { subscribed: false };

  try {
    for (const [, productId] of Object.entries(APPLE_PRODUCT_IDS)) {
      const product = store.get(productId, CdvPurchase.Platform.APPLE_APPSTORE);
      if (product?.owned) {
        return { subscribed: true, productId };
      }
    }

    return { subscribed: false };
  } catch (error) {
    console.error("[Apple IAP] Status check failed:", error);
    return { subscribed: false };
  }
};
