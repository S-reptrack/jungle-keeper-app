CREATE TABLE public.terrariums (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  name text NOT NULL,
  notes text,
  temp_min numeric,
  temp_max numeric,
  humidity_min numeric,
  humidity_max numeric,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.terrariums TO authenticated;
GRANT ALL ON public.terrariums TO service_role;

ALTER TABLE public.terrariums ENABLE ROW LEVEL SECURITY;

CREATE INDEX terrariums_user_id_idx ON public.terrariums (user_id, created_at);

CREATE POLICY "Owners can view their terrariums"
ON public.terrariums FOR SELECT TO authenticated
USING (user_id = (select auth.uid()));

CREATE POLICY "Owners can add terrariums"
ON public.terrariums FOR INSERT TO authenticated
WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Owners can update their terrariums"
ON public.terrariums FOR UPDATE TO authenticated
USING (user_id = (select auth.uid()))
WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Owners can delete their terrariums"
ON public.terrariums FOR DELETE TO authenticated
USING (user_id = (select auth.uid()));

CREATE TABLE public.terrarium_readings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  terrarium_id uuid NOT NULL REFERENCES public.terrariums(id) ON DELETE CASCADE,
  measured_at timestamptz NOT NULL DEFAULT now(),
  temp_hot numeric,
  temp_cold numeric,
  humidity numeric,
  uvb_index numeric,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, DELETE ON public.terrarium_readings TO authenticated;
GRANT ALL ON public.terrarium_readings TO service_role;

ALTER TABLE public.terrarium_readings ENABLE ROW LEVEL SECURITY;

CREATE INDEX terrarium_readings_terrarium_idx ON public.terrarium_readings (terrarium_id, measured_at DESC);
CREATE INDEX terrarium_readings_user_idx ON public.terrarium_readings (user_id, measured_at DESC);

CREATE POLICY "Owners can view their terrarium readings"
ON public.terrarium_readings FOR SELECT TO authenticated
USING (user_id = (select auth.uid()));

CREATE POLICY "Owners can add readings to their terrariums"
ON public.terrarium_readings FOR INSERT TO authenticated
WITH CHECK (
  user_id = (select auth.uid())
  AND terrarium_id IN (SELECT t.id FROM public.terrariums t WHERE t.user_id = (select auth.uid()))
);

CREATE POLICY "Owners can delete their terrarium readings"
ON public.terrarium_readings FOR DELETE TO authenticated
USING (user_id = (select auth.uid()));

ALTER TABLE public.reptiles
  ADD COLUMN terrarium_id uuid REFERENCES public.terrariums(id) ON DELETE SET NULL;

CREATE INDEX reptiles_terrarium_id_idx ON public.reptiles (terrarium_id);

CREATE OR REPLACE FUNCTION public.clear_foreign_terrarium()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.terrarium_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.terrariums t
    WHERE t.id = NEW.terrarium_id AND t.user_id = NEW.user_id
  ) THEN
    NEW.terrarium_id := NULL;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.clear_foreign_terrarium() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER reptiles_clear_foreign_terrarium
BEFORE INSERT OR UPDATE OF terrarium_id, user_id ON public.reptiles
FOR EACH ROW EXECUTE FUNCTION public.clear_foreign_terrarium();