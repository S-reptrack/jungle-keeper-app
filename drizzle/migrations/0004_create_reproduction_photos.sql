CREATE TABLE public.reproduction_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  reptile_id uuid NOT NULL REFERENCES public.reptiles(id) ON DELETE CASCADE,
  partner_id uuid NOT NULL REFERENCES public.reptiles(id) ON DELETE CASCADE,
  action text NOT NULL DEFAULT 'mating',
  taken_at date NOT NULL DEFAULT CURRENT_DATE,
  image_url text NOT NULL,
  caption text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, DELETE ON public.reproduction_photos TO authenticated;
GRANT ALL ON public.reproduction_photos TO service_role;

ALTER TABLE public.reproduction_photos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners can view their reproduction photos"
ON public.reproduction_photos FOR SELECT TO authenticated
USING (user_id = (select auth.uid()));

CREATE POLICY "Owners can add reproduction photos for their animals"
ON public.reproduction_photos FOR INSERT TO authenticated
WITH CHECK (
  user_id = (select auth.uid())
  AND reptile_id IN (SELECT r.id FROM public.reptiles r WHERE r.user_id = (select auth.uid()))
  AND partner_id IN (SELECT r.id FROM public.reptiles r WHERE r.user_id = (select auth.uid()))
);

CREATE POLICY "Owners can delete their reproduction photos"
ON public.reproduction_photos FOR DELETE TO authenticated
USING (user_id = (select auth.uid()));

CREATE INDEX reproduction_photos_user_id_idx ON public.reproduction_photos (user_id, taken_at DESC);
CREATE INDEX reproduction_photos_reptile_id_idx ON public.reproduction_photos (reptile_id);
CREATE INDEX reproduction_photos_partner_id_idx ON public.reproduction_photos (partner_id);