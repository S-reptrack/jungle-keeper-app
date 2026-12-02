export interface ReproductionPhoto {
  id: string;
  reptile_id: string;
  partner_id: string;
  action: string;
  taken_at: string;
  image_url: string;
  caption: string | null;
  created_at: string;
}

/** Storage policies require the owner's ID as the first folder. */
export function reproductionPhotoPath(userId: string, reptileId: string, fileName: string, timestamp = Date.now(), index = 0) {
  const extension = fileName.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  return `${userId}/reproduction/${reptileId}/${timestamp}-${index}.${extension}`;
}

/** A photo belongs to both animals of the pair, whichever one it was added from. */
export function isPhotoOfReptile(photo: Pick<ReproductionPhoto, 'reptile_id' | 'partner_id'>, reptileId: string) {
  return photo.reptile_id === reptileId || photo.partner_id === reptileId;
}

/** The other animal of the pair, seen from the given animal's record. */
export function photoPartnerId(photo: Pick<ReproductionPhoto, 'reptile_id' | 'partner_id'>, reptileId: string) {
  return photo.reptile_id === reptileId ? photo.partner_id : photo.reptile_id;
}

/** Photos shown on one observation: same pair (either direction), same day, same action. */
export function photosForObservation<T extends Pick<ReproductionPhoto, 'reptile_id' | 'partner_id' | 'taken_at' | 'action'>>(
  photos: T[],
  reptileId: string,
  observation: { partner_id: string; observation_date: string; action: string },
): T[] {
  return photos.filter(
    (p) =>
      isPhotoOfReptile(p, reptileId) &&
      photoPartnerId(p, reptileId) === observation.partner_id &&
      p.taken_at === observation.observation_date &&
      p.action === observation.action,
  );
}
