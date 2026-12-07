import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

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

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const allowedPriceIds = new Set([
      Deno.env.get("STRIPE_MONTHLY_PRICE_ID"),
      Deno.env.get("STRIPE_YEARLY_PRICE_ID"),
    ].filter((id): id is string => Boolean(id)));
    if (allowedPriceIds.size !== 2) throw new Error("Stripe prices are not configured");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");
    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError || !userData.user?.email) throw new Error("User not authenticated");
    const user = userData.user;
    logStep("User authenticated");

    const saveEntitlement = async (entitlement: {
      subscribed: boolean;
      product_id?: string | null;
      price_id?: string | null;
      subscription_end?: string | null;
    }) => {
      const { error } = await supabaseClient.from("subscription_entitlements").upsert({
        user_id: user.id,
        subscribed: entitlement.subscribed,
        product_id: entitlement.product_id ?? null,
        price_id: entitlement.price_id ?? null,
        subscription_end: entitlement.subscription_end ?? null,
        checked_at: new Date().toISOString(),
      }, { onConflict: "user_id" });
      if (error) throw new Error("Could not save subscription status");
    };

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });

    if (customers.data.length === 0) {
      await saveEntitlement({ subscribed: false });
      logStep("No customer found");
      return new Response(JSON.stringify({ subscribed: false }), {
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
    await saveEntitlement(result);
    logStep(subscription ? "Approved active subscription found" : "No approved active subscription found");

    return new Response(JSON.stringify(result), {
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
