import { describe, it, expect } from "vitest";
import { pickInitialLanguage } from "./initialLanguage";

describe("language at launch", () => {
  it("is French on a French device, whatever was guessed before", () => {
    expect(pickInitialLanguage("pt", false, ["fr-FR", "en-US"])).toBe("fr");
    expect(pickInitialLanguage(null, false, ["fr"])).toBe("fr");
  });
  it("follows a supported device language", () => {
    expect(pickInitialLanguage(null, false, ["de-DE"])).toBe("de");
  });
  it("falls back to French when the device language is not supported", () => {
    expect(pickInitialLanguage(null, false, ["it-IT"])).toBe("fr");
    expect(pickInitialLanguage(null, false, [])).toBe("fr");
  });
  it("keeps the language the user picked themselves", () => {
    expect(pickInitialLanguage("en", true, ["fr-FR"])).toBe("en");
  });
});
