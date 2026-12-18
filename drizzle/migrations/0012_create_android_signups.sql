CREATE TABLE public.android_signups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE CHECK (char_length(email) BETWEEN 3 AND 255 AND email = lower(email)),
  phone_model text CHECK (phone_model IS NULL OR char_length(phone_model) <= 100),
  wants_testing boolean NOT NULL DEFAULT false,
  wants_announcement boolean NOT NULL DEFAULT false,
  language text NOT NULL DEFAULT 'fr' CHECK (char_length(language) <= 10),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (wants_testing OR wants_announcement)
);

CREATE INDEX android_signups_created_at_idx ON public.android_signups (created_at DESC, id);

GRANT SELECT, DELETE ON public.android_signups TO authenticated;
GRANT ALL ON public.android_signups TO service_role;

ALTER TABLE public.android_signups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read Android signups" ON public.android_signups
  FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins can delete Android signups" ON public.android_signups
  FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));