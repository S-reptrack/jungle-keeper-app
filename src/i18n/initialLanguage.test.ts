import { describe, it, expect } from "vitest";
import { pickInitialLanguage, shouldAskLanguage } from "./initialLanguage";

describe("language at launch", () => {
  it("is French on a French device, whatever was guessed before", () => {
    expect(pickInitialLanguage("pt", false, ["fr-FR", "en-US"])).toBe("fr");
    expect(pickInitialLanguage(null, false, ["fr"])).toBe("fr");
  });
  it.each([
    ["fr-FR", "fr"], ["en-US", "en"], ["es-ES", "es"],
    ["de-DE", "de"], ["pt-BR", "pt"], ["nl-NL", "nl"],
    ["pl-PL", "pl"], ["ja-JP", "ja"], ["zh-CN", "zh"],
  ])("uses browser language %s as %s on a first visit", (browser, expected) => {
    expect(pickInitialLanguage(null, false, [browser])).toBe(expected);
  });
  it("uses the first supported language in the browser preference order", () => {
    expect(pickInitialLanguage(null, false, ["it-IT", "es-MX", "en-US"])).toBe("es");
  });
  it("falls back to French when the device language is not supported", () => {
    expect(pickInitialLanguage(null, false, ["it-IT"])).toBe("fr");
    expect(pickInitialLanguage(null, false, [])).toBe("fr");
  });
  it("keeps the language the user picked themselves", () => {
    expect(pickInitialLanguage("en", true, ["fr-FR"])).toBe("en");
  });
});

describe("language screen at first launch", () => {
  it("is shown in the installed app until a language is picked", () => {
    expect(shouldAskLanguage(false, true)).toBe(true);
  });
  it("is never shown again once a language is picked", () => {
    expect(shouldAskLanguage(true, true)).toBe(false);
  });
  it("is not shown on the website", () => {
    expect(shouldAskLanguage(false, false)).toBe(false);
  });
});
