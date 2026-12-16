import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { summarizeAppleReceipts } from "../_shared/appleEntitlements.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string) => {
  console.log(`[VALIDATE-APPLE-RECEIPT] ${step}`);
};

const APPLE_PRODUCTION_URL = "https://buy.itunes.apple.com/verifyReceipt";
const APPLE_SANDBOX_URL = "https://sandbox.itunes.apple.com/verifyReceipt";
const VERIFICATION_FAILED = 6777017;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    logStep("Function started");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated");
    logStep("User authenticated");

    const requestPayload = await req.json();
    const receiptData = requestPayload.receiptData
      ?? (requestPayload.transaction?.type === "ios-appstore"
        ? requestPayload.transaction.appStoreReceipt
        : null);
    const transactionId = requestPayload.transactionId ?? requestPayload.transaction?.id ?? null;
    if (!receiptData) throw new Error("Receipt data required");
    logStep("Receipt received");

    const sharedSecret = Deno.env.get("APPLE_SHARED_SECRET");
    if (!sharedSecret) throw new Error("APPLE_SHARED_SECRET not configured");

    const requestBody = {
      "receipt-data": receiptData,
      password: sharedSecret,
      "exclude-old-transactions": true,
    };

    logStep("Validating with Apple Production");
    let appleResponse = await fetch(APPLE_PRODUCTION_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
    });

    let appleData = await appleResponse.json();
    logStep("Production response");

    if (appleData.status === 21007) {
      logStep("Sandbox receipt detected, retrying with sandbox endpoint");
      appleResponse = await fetch(APPLE_SANDBOX_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });
      appleData = await appleResponse.json();
      logStep("Sandbox response");
    }

    if (appleData.status !== 0) {
      logStep("Invalid receipt");
      return new Response(JSON.stringify({
        ok: false,
        code: VERIFICATION_FAILED,
        message: "Apple receipt could not be validated",
        data: { latest_receipt: true },
        valid: false,
        subscribed: false,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const latestReceiptInfo = Array.isArray(appleData.latest_receipt_info)
      ? appleData.latest_receipt_info
      : [];
    const { activeSubscription, collection } = summarizeAppleReceipts(latestReceiptInfo);
    const isSubscribed = Boolean(activeSubscription);
    const expiresAt = activeSubscription?.expires_date_ms
      ? new Date(Number(activeSubscription.expires_date_ms)).toISOString()
      : null;

    const { error: entitlementError } = await supabaseClient
      .from("subscription_entitlements")
      .upsert({
        user_id: user.id,
        subscribed: isSubscribed,
        product_id: activeSubscription?.product_id || null,
        price_id: null,
        subscription_end: expiresAt,
        checked_at: new Date().toISOString(),
      }, { onConflict: "user_id" });
    if (entitlementError) throw new Error("Could not save subscription status");
    logStep("Subscription status saved");

    const nativeTransaction = appleData.receipt && typeof appleData.receipt === "object"
      ? { ...appleData.receipt, type: "ios-appstore" }
      : { type: "ios-appstore", id: transactionId };

    return new Response(JSON.stringify({
      ok: true,
      data: {
        id: appleData.receipt?.bundle_id || requestPayload.id || "com.sreptrack.app",
        latest_receipt: true,
        transaction: nativeTransaction,
        collection,
        date: new Date().toISOString(),
      },
      valid: true,
      subscribed: isSubscribed,
      productId: activeSubscription?.product_id || null,
      expiresDate: activeSubscription?.expires_date || null,
      environment: appleData.environment || "unknown",
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR");
    return new Response(JSON.stringify({
      ok: false,
      code: VERIFICATION_FAILED,
      message: errorMessage,
      data: { latest_receipt: false },
      error: errorMessage,
      valid: false,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
