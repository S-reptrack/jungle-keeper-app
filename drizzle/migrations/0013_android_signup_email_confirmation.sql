ALTER TABLE public.android_signups
  ADD COLUMN email_confirmed_at timestamptz,
  ADD COLUMN confirmation_sent_at timestamptz,
  ADD COLUMN confirmation_token_hash text;

CREATE UNIQUE INDEX android_signups_confirmation_token_hash_idx
  ON public.android_signups (confirmation_token_hash);