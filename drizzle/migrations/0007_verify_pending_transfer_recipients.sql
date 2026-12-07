UPDATE public.animal_transfers
SET to_user_id = NULL
WHERE status = 'pending'::transfer_status AND to_user_id IS NOT NULL;
