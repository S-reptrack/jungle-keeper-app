/** Longest side kept for an uploaded photo; phone originals exceed the storage size limit. */
export const MAX_PHOTO_SIDE = 2000;

/** Scaled-down size keeping proportions; never enlarges. */
export function fitWithin(width: number, height: number, maxSide = MAX_PHOTO_SIDE) {
  const longest = Math.max(width, height);
  if (longest <= maxSide) return { width, height };
  const ratio = maxSide / longest;
  return { width: Math.round(width * ratio), height: Math.round(height * ratio) };
}

/**
 * Shrinks a phone photo to a JPEG the storage accepts (size limit and allowed types).
 * Falls back to the original file when the browser cannot decode it.
 */
export async function prepareImageForUpload(file: File): Promise<File> {
  try {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const { width, height } = fitWithin(img.naturalWidth, img.naturalHeight);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return file;
      ctx.drawImage(img, 0, 0, width, height);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
      if (!blob) return file;
      const name = file.name.replace(/\.[^.]*$/, "") || "photo";
      return new File([blob], `${name}.jpg`, { type: "image/jpeg" });
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch {
    return file;
  }
}
