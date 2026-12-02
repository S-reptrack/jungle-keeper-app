import { describe, expect, it } from 'vitest';
import { isPhotoOfReptile, photoPartnerId, photosForObservation, reproductionPhotoPath } from './reproductionPhotos';

const photo = { reptile_id: 'hypo-sonora', partner_id: 'hypo-blood', taken_at: '2026-12-01', action: 'mating' };

describe('reproduction photos are shared by both animals of the pair', () => {
  it('shows a photo added from one animal in the album of its partner too', () => {
    expect(isPhotoOfReptile(photo, 'hypo-sonora')).toBe(true);
    expect(isPhotoOfReptile(photo, 'hypo-blood')).toBe(true);
    expect(isPhotoOfReptile(photo, 'other-snake')).toBe(false);
  });

  it('names the other animal of the pair from each side', () => {
    expect(photoPartnerId(photo, 'hypo-sonora')).toBe('hypo-blood');
    expect(photoPartnerId(photo, 'hypo-blood')).toBe('hypo-sonora');
  });

  it('attaches the photo to the mirrored observation on the partner record', () => {
    const mirrored = { partner_id: 'hypo-sonora', observation_date: '2026-12-01', action: 'mating' };
    expect(photosForObservation([photo], 'hypo-blood', mirrored)).toHaveLength(1);
    expect(photosForObservation([photo], 'hypo-blood', { ...mirrored, observation_date: '2026-12-02' })).toHaveLength(0);
    expect(photosForObservation([photo], 'hypo-blood', { ...mirrored, partner_id: 'other-snake' })).toHaveLength(0);
  });

  it('stores files under the owner folder required by private storage', () => {
    expect(reproductionPhotoPath('owner-1', 'hypo-sonora', 'IMG_1.JPEG', 1000, 2))
      .toBe('owner-1/reproduction/hypo-sonora/1000-2.jpeg');
  });
});
