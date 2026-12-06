import { describe, expect, it } from "vitest";
import { foodStageLabel, foodTypeLabel } from "./foodLabels";
import fr from "@/i18n/locales/fr.json";
import en from "@/i18n/locales/en.json";
import es from "@/i18n/locales/es.json";
import de from "@/i18n/locales/de.json";
import pt from "@/i18n/locales/pt.json";
import nl from "@/i18n/locales/nl.json";
import pl from "@/i18n/locales/pl.json";
import ja from "@/i18n/locales/ja.json";
import zh from "@/i18n/locales/zh.json";

const locales = { fr, en, es, de, pt, nl, pl, ja, zh };
const translator = (locale: unknown) => (key: string): string => {
  const value = key.split(".").reduce<unknown>((obj, part) => (obj as Record<string, unknown>)?.[part], locale);
  return typeof value === "string" ? value : key;
};

describe("food labels in exports", () => {
  it("uses translated mouse types and stages in all 9 languages", () => {
    for (const [lang, locale] of Object.entries(locales)) {
      const t = translator(locale);
      expect(foodTypeLabel("mouse", t), lang).toBe(locale.feeding.mice.title);
      expect(foodStageLabel("rat", "extraLarge", t), lang).toBe(t("feeding.rats.extraLarge"));
      expect(foodTypeLabel("mouse", t)).not.toBe("mouse");
      expect(foodStageLabel("rat", "extraLarge", t)).not.toBe("extraLarge");
    }
  });

  it("keeps an old custom stage readable instead of showing a translation key", () => {
    expect(foodStageLabel("mouse", "custom", translator(fr))).toBe("custom");
    expect(foodStageLabel("mouse", "", translator(fr))).toBe("—");
  });
});
