import { describe, expect, it } from "vitest";
import { PHOTO_ID, isPhotoId } from "./photoIdentification";

describe("identification par photo", () => {
  it("reconnaît la valeur cochée, pas un numéro de puce ou une case vide", () => {
    expect(isPhotoId(PHOTO_ID)).toBe(true);
    expect(isPhotoId(" photo ")).toBe(true);
    expect(isPhotoId("250228500012345")).toBe(false);
    expect(isPhotoId(null)).toBe(false);
  });
});
