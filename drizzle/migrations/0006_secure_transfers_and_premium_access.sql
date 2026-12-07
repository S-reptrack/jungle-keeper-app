CREATE TABLE public.subscription_entitlements (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  subscribed boolean NOT NULL DEFAULT false,
  product_id text,
  price_id text,
  subscription_end timestamp with time zone,
  checked_at timestamp with time zone NOT NULL DEFAULT now()
);
GRANT SELECT ON public.subscription_entitlements TO authenticated;
GRANT ALL ON public.subscription_entitlements TO service_role;
ALTER TABLE public.subscription_entitlements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own subscription entitlement"
ON public.subscription_entitlements FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() = _user_id AND EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  );
$$;
CREATE OR REPLACE FUNCTION public.is_admin(check_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() = check_user_id AND EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = check_user_id AND role = 'admin'::app_role
  );
$$;
CREATE OR REPLACE FUNCTION public.is_tester(check_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() = check_user_id AND EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = check_user_id AND role = 'tester'::app_role
  );
$$;
CREATE OR REPLACE FUNCTION public.is_beta_tester(check_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() = check_user_id AND EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = check_user_id AND role = 'beta_tester'::app_role
  );
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_admin(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_tester(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_beta_tester(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_admin(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_tester(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_beta_tester(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.has_premium_access(check_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() = check_user_id AND (
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = check_user_id AND role = 'admin'::app_role)
    OR (
      EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = check_user_id AND role = 'tester'::app_role)
      AND NOT EXISTS (
        SELECT 1 FROM public.profiles p
        JOIN public.tester_invitations ti ON lower(ti.email) = lower(p.email)
        WHERE p.user_id = check_user_id AND ti.status = 'accepted'
          AND (ti.suspended OR ti.trial_end_date < CURRENT_DATE)
      )
    )
    OR EXISTS (
      SELECT 1 FROM auth.users u
      WHERE u.id = check_user_id AND u.created_at + interval '7 days' > now()
    )
    OR EXISTS (
      SELECT 1 FROM public.subscription_entitlements se
      WHERE se.user_id = check_user_id AND se.subscribed
        AND (se.subscription_end > now() OR (se.subscription_end IS NULL AND se.checked_at > now() - interval '1 day'))
    )
  );
$$;
REVOKE EXECUTE ON FUNCTION public.has_premium_access(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_premium_access(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.is_expired_tester(check_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() = check_user_id
    AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = check_user_id AND role = 'tester'::app_role)
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      JOIN public.tester_invitations ti ON lower(ti.email) = lower(p.email)
      WHERE p.user_id = check_user_id AND ti.status = 'accepted' AND ti.trial_end_date < CURRENT_DATE
    );
$$;
REVOKE EXECUTE ON FUNCTION public.is_expired_tester(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.is_former_tester_locked(check_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() = check_user_id
    AND NOT public.has_premium_access(check_user_id)
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      JOIN public.tester_invitations ti ON lower(ti.email) = lower(p.email)
      WHERE p.user_id = check_user_id AND ti.status = 'accepted'
        AND now() >= ti.trial_end_date + interval '12 months' + interval '7 days'
    );
$$;
REVOKE EXECUTE ON FUNCTION public.is_former_tester_locked(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_former_tester_locked(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.can_access_reptile(target_reptile_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.reptiles r
    WHERE r.id = target_reptile_id AND (
      r.previous_owner_id = auth.uid()
      OR (
        r.user_id = auth.uid()
        AND (
          NOT public.is_former_tester_locked(auth.uid())
          OR r.status NOT IN ('active', 'for_sale')
          OR r.id IN (
            SELECT visible.id FROM (
              SELECT id FROM public.reptiles
              WHERE user_id = auth.uid() AND status IN ('active', 'for_sale')
              ORDER BY created_at, id LIMIT 5
            ) AS visible
          )
        )
      )
    )
  );
$$;
REVOKE EXECUTE ON FUNCTION public.can_access_reptile(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_access_reptile(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.can_access_record(target_reptile_id uuid, record_owner_id uuid, allow_previous_owner boolean)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.can_access_reptile(target_reptile_id) AND (
    record_owner_id = auth.uid()
    OR (allow_previous_owner AND EXISTS (
      SELECT 1 FROM public.reptiles r WHERE r.id = target_reptile_id AND r.previous_owner_id = auth.uid()
    ))
  );
$$;
REVOKE EXECUTE ON FUNCTION public.can_access_record(uuid, uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_access_record(uuid, uuid, boolean) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.is_transfer_recipient(transfer_to_email text, transfer_to_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() IS NOT NULL AND (
    (transfer_to_user_id IS NOT NULL AND transfer_to_user_id = auth.uid())
    OR (transfer_to_user_id IS NULL AND lower(transfer_to_email) = lower(coalesce(auth.jwt() ->> 'email', '')))
  );
$$;
CREATE OR REPLACE FUNCTION public.can_see_transfer_sender(sender_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.animal_transfers at
    WHERE at.from_user_id = sender_user_id AND public.is_transfer_recipient(at.to_user_email, at.to_user_id)
  );
$$;

DROP POLICY IF EXISTS "Users can update transfers sent to them" ON public.animal_transfers;
DROP POLICY IF EXISTS "Users can cancel their own transfers" ON public.animal_transfers;
REVOKE UPDATE ON public.animal_transfers FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.respond_to_animal_transfer(transfer_id uuid, response text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  transfer_row public.animal_transfers%ROWTYPE;
  current_email text;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF response NOT IN ('accepted', 'rejected') THEN RAISE EXCEPTION 'Invalid transfer response'; END IF;
  IF NOT public.has_premium_access(auth.uid()) THEN RAISE EXCEPTION 'Premium subscription required'; END IF;
  current_email := lower(coalesce(auth.jwt() ->> 'email', ''));
  SELECT * INTO transfer_row FROM public.animal_transfers WHERE id = transfer_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Transfer not found'; END IF;
  IF transfer_row.status <> 'pending'::transfer_status THEN RAISE EXCEPTION 'Transfer is no longer pending'; END IF;
  IF NOT (
    (transfer_row.to_user_id IS NOT NULL AND transfer_row.to_user_id = auth.uid())
    OR (transfer_row.to_user_id IS NULL AND lower(transfer_row.to_user_email) = current_email)
  ) THEN RAISE EXCEPTION 'Not the transfer recipient'; END IF;
  IF response = 'accepted' AND NOT EXISTS (
    SELECT 1 FROM public.reptiles WHERE id = transfer_row.reptile_id AND user_id = transfer_row.from_user_id
  ) THEN RAISE EXCEPTION 'The sender no longer owns this reptile'; END IF;
  UPDATE public.animal_transfers
  SET status = response::transfer_status,
      to_user_id = CASE WHEN response = 'accepted' THEN auth.uid() ELSE transfer_row.to_user_id END
  WHERE id = transfer_id;
END;
$$;
CREATE OR REPLACE FUNCTION public.cancel_animal_transfer(transfer_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  UPDATE public.animal_transfers
  SET status = 'cancelled'::transfer_status
  WHERE id = transfer_id AND from_user_id = auth.uid() AND status = 'pending'::transfer_status;
  IF NOT FOUND THEN RAISE EXCEPTION 'Pending transfer not found'; END IF;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.respond_to_animal_transfer(uuid, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.cancel_animal_transfer(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.respond_to_animal_transfer(uuid, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.cancel_animal_transfer(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.handle_transfer_acceptance()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status = 'accepted' AND OLD.status = 'pending' THEN
    IF NEW.to_user_id IS NULL OR NOT EXISTS (
      SELECT 1 FROM public.reptiles WHERE id = NEW.reptile_id AND user_id = OLD.from_user_id
    ) THEN RAISE EXCEPTION 'Invalid transfer ownership'; END IF;
    UPDATE public.reptiles
    SET user_id = NEW.to_user_id, previous_owner_id = NEW.from_user_id,
        transferred_at = now(), status = 'active', status_date = CURRENT_DATE, updated_at = now()
    WHERE id = NEW.reptile_id AND user_id = OLD.from_user_id;
    UPDATE public.feedings SET user_id = NEW.to_user_id WHERE reptile_id = NEW.reptile_id AND user_id = OLD.from_user_id;
    UPDATE public.health_records SET user_id = NEW.to_user_id WHERE reptile_id = NEW.reptile_id AND user_id = OLD.from_user_id;
    UPDATE public.weight_records SET user_id = NEW.to_user_id WHERE reptile_id = NEW.reptile_id AND user_id = OLD.from_user_id;
    UPDATE public.reproduction_observations SET user_id = NEW.to_user_id WHERE reptile_id = NEW.reptile_id AND user_id = OLD.from_user_id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.enforce_reptile_account_rules()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status = 'for_sale' AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'for_sale')
     AND NOT public.has_premium_access(NEW.user_id) THEN
    RAISE EXCEPTION 'Premium subscription required for sale listings';
  END IF;
  IF NEW.status IN ('active', 'for_sale')
     AND (TG_OP = 'INSERT' OR OLD.status NOT IN ('active', 'for_sale') OR OLD.user_id IS DISTINCT FROM NEW.user_id)
     AND NOT public.has_premium_access(NEW.user_id) THEN
    IF public.is_expired_tester(NEW.user_id) THEN
      RAISE EXCEPTION 'Expired testers cannot add reptiles';
    END IF;
    IF (SELECT count(*) FROM public.reptiles WHERE user_id = NEW.user_id AND status IN ('active', 'for_sale')) >= 5 THEN
      RAISE EXCEPTION 'Free tier is limited to 5 reptiles';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS enforce_reptile_account_rules ON public.reptiles;
CREATE TRIGGER enforce_reptile_account_rules
BEFORE INSERT OR UPDATE ON public.reptiles FOR EACH ROW EXECUTE FUNCTION public.enforce_reptile_account_rules();

CREATE OR REPLACE FUNCTION public.set_tester_activity_timestamp()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  NEW.created_at := now();
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS set_tester_activity_timestamp ON public.tester_activity;
CREATE TRIGGER set_tester_activity_timestamp
BEFORE INSERT ON public.tester_activity FOR EACH ROW EXECUTE FUNCTION public.set_tester_activity_timestamp();
DROP POLICY IF EXISTS "Users can update their own activity" ON public.tester_activity;
REVOKE UPDATE ON public.tester_activity FROM PUBLIC, anon, authenticated;

DROP POLICY IF EXISTS "Users can create transfers for their reptiles" ON public.animal_transfers;
CREATE POLICY "Users can create transfers for their reptiles"
ON public.animal_transfers FOR INSERT TO authenticated
WITH CHECK (
  auth.uid() = from_user_id AND public.has_premium_access(auth.uid())
  AND status = 'pending'::transfer_status AND to_user_id IS NULL
  AND EXISTS (SELECT 1 FROM public.reptiles WHERE id = reptile_id AND user_id = auth.uid())
);

DROP POLICY IF EXISTS "Users can view their own reptiles" ON public.reptiles;
CREATE POLICY "Users can view their own reptiles"
ON public.reptiles FOR SELECT TO authenticated USING (public.can_access_reptile(id));

DROP POLICY IF EXISTS "Users can view their own feedings" ON public.feedings;
CREATE POLICY "Users can view their own feedings" ON public.feedings FOR SELECT TO authenticated
USING (public.can_access_record(reptile_id, user_id, true));
DROP POLICY IF EXISTS "Users can view their own weight records" ON public.weight_records;
CREATE POLICY "Users can view their own weight records" ON public.weight_records FOR SELECT TO authenticated
USING (public.can_access_record(reptile_id, user_id, true));
DROP POLICY IF EXISTS "Users can view their own observations" ON public.reproduction_observations;
CREATE POLICY "Users can view their own observations" ON public.reproduction_observations FOR SELECT TO authenticated
USING (public.can_access_record(reptile_id, user_id, true));
DROP POLICY IF EXISTS "Users can view their own health records" ON public.health_records;
CREATE POLICY "Users can view their own health records" ON public.health_records FOR SELECT TO authenticated
USING (public.can_access_record(reptile_id, user_id, false));
DROP POLICY IF EXISTS "Users can view their own bowel records" ON public.bowel_records;
CREATE POLICY "Users can view their own bowel records" ON public.bowel_records FOR SELECT TO authenticated
USING (public.can_access_record(reptile_id, user_id, false));
DROP POLICY IF EXISTS "Users can view their own shedding records" ON public.shedding_records;
CREATE POLICY "Users can view their own shedding records" ON public.shedding_records FOR SELECT TO authenticated
USING (public.can_access_record(reptile_id, user_id, false));
DROP POLICY IF EXISTS "Users can view their own reptile photos" ON public.reptile_photos;
CREATE POLICY "Users can view their own reptile photos" ON public.reptile_photos FOR SELECT TO authenticated
USING (user_id = auth.uid() AND public.can_access_reptile(reptile_id));
DROP POLICY IF EXISTS "Owners can view their reproduction photos" ON public.reproduction_photos;
CREATE POLICY "Owners can view their reproduction photos" ON public.reproduction_photos FOR SELECT TO authenticated
USING (user_id = auth.uid() AND public.can_access_reptile(reptile_id));
DROP POLICY IF EXISTS "Users can view their own genealogy" ON public.reptile_genealogy;
CREATE POLICY "Users can view their own genealogy" ON public.reptile_genealogy FOR SELECT TO authenticated
USING (user_id = auth.uid() AND public.can_access_reptile(reptile_id));

DROP POLICY IF EXISTS "Owners can add terrariums" ON public.terrariums;
CREATE POLICY "Owners can add terrariums" ON public.terrariums FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid() AND public.has_premium_access(auth.uid()));
DROP POLICY IF EXISTS "Owners can update their terrariums" ON public.terrariums;
CREATE POLICY "Owners can update their terrariums" ON public.terrariums FOR UPDATE TO authenticated
USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid() AND public.has_premium_access(auth.uid()));
DROP POLICY IF EXISTS "Owners can view their terrariums" ON public.terrariums;
CREATE POLICY "Owners can view their terrariums" ON public.terrariums FOR SELECT TO authenticated
USING (user_id = auth.uid() AND public.has_premium_access(auth.uid()));
DROP POLICY IF EXISTS "Owners can add readings to their terrariums" ON public.terrarium_readings;
CREATE POLICY "Owners can add readings to their terrariums" ON public.terrarium_readings FOR INSERT TO authenticated
WITH CHECK (
  user_id = auth.uid() AND public.has_premium_access(auth.uid())
  AND EXISTS (SELECT 1 FROM public.terrariums t WHERE t.id = terrarium_id AND t.user_id = auth.uid())
);
DROP POLICY IF EXISTS "Owners can view their terrarium readings" ON public.terrarium_readings;
CREATE POLICY "Owners can view their terrarium readings" ON public.terrarium_readings FOR SELECT TO authenticated
USING (user_id = auth.uid() AND public.has_premium_access(auth.uid()));

DROP POLICY IF EXISTS "Users can create their own genealogy" ON public.reptile_genealogy;
CREATE POLICY "Users can create their own genealogy" ON public.reptile_genealogy FOR INSERT TO authenticated
WITH CHECK (
  auth.uid() = user_id AND public.has_premium_access(auth.uid())
  AND EXISTS (SELECT 1 FROM public.reptiles WHERE id = reptile_id AND user_id = auth.uid())
);
DROP POLICY IF EXISTS "Users can update their own genealogy" ON public.reptile_genealogy;
CREATE POLICY "Users can update their own genealogy" ON public.reptile_genealogy FOR UPDATE TO authenticated
USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id AND public.has_premium_access(auth.uid()));
