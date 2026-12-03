import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Camera, ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { ReproductionPhoto } from "@/lib/reproductionPhotos";

/** Lets the breeder pick several pictures from the gallery or take one with the camera. */
export const ReproductionPhotoPicker = ({
  files,
  onChange,
  disabled,
}: {
  files: File[];
  onChange: (files: File[]) => void;
  disabled?: boolean;
}) => {
  const { t } = useTranslation();
  const galleryRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const add = (list: FileList | null) => {
    if (list?.length) onChange([...files, ...Array.from(list)]);
  };

  return (
    <div className="space-y-2 min-w-0">
      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          add(e.target.files);
          e.target.value = "";
        }}
      />
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          add(e.target.files);
          e.target.value = "";
        }}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <Button type="button" variant="outline" className="min-h-[44px] min-w-0" disabled={disabled} onClick={() => galleryRef.current?.click()}>
          <ImagePlus className="w-4 h-4 mr-2" />
          {t("reproduction.photos.choose")}
        </Button>
        <Button type="button" variant="outline" className="min-h-[44px] min-w-0" disabled={disabled} onClick={() => cameraRef.current?.click()}>
          <Camera className="w-4 h-4 mr-2" />
          {t("reproduction.photos.take")}
        </Button>
      </div>
      {files.length > 0 && (
        <ul className="space-y-1">
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`} className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="truncate">📷 {file.name}</span>
              <button
                type="button"
                className="p-1 shrink-0"
                aria-label={t("common.delete")}
                onClick={() => onChange(files.filter((_, i) => i !== index))}
              >
                <X className="w-4 h-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

/** Square thumbnail loaded from private storage. */
export const ReproductionPhotoThumb = ({
  photo,
  onClick,
  className = "w-16 h-16",
}: {
  photo: ReproductionPhoto;
  onClick: () => void;
  className?: string;
}) => {
  const [url, setUrl] = useState("");

  useEffect(() => {
    let active = true;
    supabase.storage
      .from("reptile-images")
      .createSignedUrl(photo.image_url, 60 * 60)
      .then(({ data }) => {
        if (active && data?.signedUrl) setUrl(data.signedUrl);
      });
    return () => {
      active = false;
    };
  }, [photo.image_url]);

  return (
    <button type="button" onClick={onClick} className={`${className} rounded-md overflow-hidden bg-muted shrink-0 flex items-center justify-center`}>
      {url ? (
        <img src={url} alt={photo.caption || "Photo"} className="w-full h-full object-cover" loading="lazy" />
      ) : (
        <Camera className="w-5 h-5 text-muted-foreground" />
      )}
    </button>
  );
};
