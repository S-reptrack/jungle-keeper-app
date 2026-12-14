// Identification par photo : pour un animal trop jeune pour recevoir une puce ou
// une bague. La valeur est rangée dans `identification_number`, sans colonne dédiée.
export const PHOTO_ID = "Photo";

export const isPhotoId = (value: string | null | undefined): boolean =>
  (value || "").trim().toLowerCase() === PHOTO_ID.toLowerCase();
