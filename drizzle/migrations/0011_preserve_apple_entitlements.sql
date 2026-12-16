CREATE OR REPLACE FUNCTION public.save_stripe_entitlement(
  p_user_id uuid,
  p_subscribed boolean,
  p_product_id text,
  p_price_id text,
  p_subscription_end timestamp with time zone
)
RETURNS public.subscription_entitlements
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  saved_entitlement public.subscription_entitlements;
BEGIN
  INSERT INTO public.subscription_entitlements (
    user_id,
    subscribed,
    product_id,
    price_id,
    subscription_end,
    checked_at
  ) VALUES (
    p_user_id,
    p_subscribed,
    p_product_id,
    p_price_id,
    p_subscription_end,
    now()
  )
  ON CONFLICT (user_id) DO UPDATE SET
    subscribed = EXCLUDED.subscribed,
    product_id = EXCLUDED.product_id,
    price_id = EXCLUDED.price_id,
    subscription_end = EXCLUDED.subscription_end,
    checked_at = EXCLUDED.checked_at
  WHERE NOT (
    subscription_entitlements.subscribed
    AND subscription_entitlements.product_id IN (
      'com.sreptrack.app.premium.monthly',
      'com.sreptrack.app.premium.yearly'
    )
    AND (
      subscription_entitlements.subscription_end > now()
      OR (
        subscription_entitlements.subscription_end IS NULL
        AND subscription_entitlements.checked_at > now() - interval '1 day'
      )
    )
  )
  RETURNING * INTO saved_entitlement;

  IF NOT FOUND THEN
    SELECT * INTO saved_entitlement
    FROM public.subscription_entitlements
    WHERE user_id = p_user_id;
  END IF;

  RETURN saved_entitlement;
END;
$function$;

REVOKE ALL ON FUNCTION public.save_stripe_entitlement(uuid, boolean, text, text, timestamp with time zone) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.save_stripe_entitlement(uuid, boolean, text, text, timestamp with time zone) TO service_role;