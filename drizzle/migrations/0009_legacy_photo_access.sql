CREATE POLICY "Users can view photos linked to their records"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'reptile-images' AND (
    EXISTS (SELECT 1 FROM public.reptile_photos p WHERE p.user_id = auth.uid() AND p.image_url = name)
    OR EXISTS (SELECT 1 FROM public.reptiles r WHERE r.user_id = auth.uid() AND r.image_url = name)
  )
);

CREATE POLICY "Users can delete legacy photos linked to their records"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'reptile-images'
  AND EXISTS (SELECT 1 FROM public.reptile_photos p WHERE p.user_id = auth.uid() AND p.image_url = name)
);

CREATE INDEX IF NOT EXISTS reptile_photos_image_url_idx ON public.reptile_photos (image_url);
CREATE INDEX IF NOT EXISTS reptiles_image_url_idx ON public.reptiles (image_url);