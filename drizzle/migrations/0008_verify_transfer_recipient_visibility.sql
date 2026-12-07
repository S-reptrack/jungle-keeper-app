DROP POLICY IF EXISTS "Recipients can view reptiles being transferred to them" ON public.reptiles;
CREATE POLICY "Recipients can view reptiles being transferred to them"
ON public.reptiles FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.animal_transfers at
  WHERE at.reptile_id = reptiles.id AND at.status = 'pending'::transfer_status
    AND public.is_transfer_recipient(at.to_user_email, at.to_user_id)
));
