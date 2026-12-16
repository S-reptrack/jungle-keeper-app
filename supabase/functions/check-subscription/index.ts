import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { isActiveAppleEntitlement } from "../_shared/appleEntitlements.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string) => {
  console.log(`[CHECK-SUBSCRIPTION] ${step}`);
};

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
    if (userError || !userData.user?.email) throw new Error("User not authenticated");
    const user = userData.user;
    logStep("User authenticated");

    const { data: existingEntitlement, error: entitlementReadError } = await supabaseClient
      .from("subscription_entitlements")
      .select("subscribed, product_id, price_id, subscription_end, checked_at")
      .eq("user_id", user.id)
      .maybeSingle();
    if (entitlementReadError) throw new Error("Could not read subscription status");

    if (isActiveAppleEntitlement(existingEntitlement)) {
      logStep("Active Apple subscription preserved");
      return new Response(JSON.stringify({
        subscribed: true,
        product_id: existingEntitlement.product_id,
        price_id: existingEntitlement.price_id,
        subscription_end: existingEntitlement.subscription_end,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const allowedPriceIds = new Set([
      Deno.env.get("STRIPE_MONTHLY_PRICE_ID"),
      Deno.env.get("STRIPE_YEARLY_PRICE_ID"),
    ].filter((id): id is string => Boolean(id)));
    if (allowedPriceIds.size !== 2) throw new Error("Stripe prices are not configured");

    const saveEntitlement = async (entitlement: {
      subscribed: boolean;
      product_id?: string | null;
      price_id?: string | null;
      subscription_end?: string | null;
    }) => {
      const { data: savedEntitlement, error } = await supabaseClient.rpc("save_stripe_entitlement", {
        p_user_id: user.id,
        p_subscribed: entitlement.subscribed,
        p_product_id: entitlement.product_id ?? null,
        p_price_id: entitlement.price_id ?? null,
        p_subscription_end: entitlement.subscription_end ?? null,
      });
      if (error || !savedEntitlement) throw new Error("Could not save subscription status");

      if (isActiveAppleEntitlement(savedEntitlement)) {
        return {
          subscribed: true,
          product_id: savedEntitlement.product_id,
          price_id: savedEntitlement.price_id,
          subscription_end: savedEntitlement.subscription_end,
        };
      }

      return {
        subscribed: entitlement.subscribed,
        product_id: entitlement.product_id ?? null,
        price_id: entitlement.price_id ?? null,
        subscription_end: entitlement.subscription_end ?? null,
      };
    };

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });

    if (customers.data.length === 0) {
      const result = await saveEntitlement({ subscribed: false });
      logStep("No customer found");
      return new Response(JSON.stringify(result), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const subscriptions = await stripe.subscriptions.list({
      customer: customers.data[0].id,
      status: "active",
      limit: 10,
    });
    const subscription = subscriptions.data.find((candidate) =>
      candidate.items.data.some((item) => allowedPriceIds.has(item.price.id))
    );
    const item = subscription?.items.data.find((candidate) => allowedPriceIds.has(candidate.price.id));
    let subscriptionEnd: string | null = null;

    if (subscription?.current_period_end) {
      const endTimestamp = Number(subscription.current_period_end);
      if (Number.isFinite(endTimestamp)) {
        subscriptionEnd = new Date(endTimestamp * 1000).toISOString();
      }
    }

    const result = {
      subscribed: Boolean(subscription),
      product_id: item?.price.product || null,
      price_id: item?.price.id || null,
      subscription_end: subscriptionEnd,
    };
    const savedResult = await saveEntitlement(result);
    logStep(subscription ? "Approved active subscription found" : "No approved active subscription found");

    return new Response(JSON.stringify(savedResult), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR");
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
