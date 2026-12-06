import { describe, it, expect, vi } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
// The real i18n setup needs a browser; only the current language matters here.
vi.mock("@/i18n/config", () => ({ default: { language: "fr" } }));
import { translateUiText, UI_TABLES } from "./uiText";
import fr from "@/i18n/locales/fr.json";
import en from "@/i18n/locales/en.json";
import es from "@/i18n/locales/es.json";
import de from "@/i18n/locales/de.json";
import pt from "@/i18n/locales/pt.json";
import nl from "@/i18n/locales/nl.json";
import pl from "@/i18n/locales/pl.json";
import ja from "@/i18n/locales/ja.json";
import zh from "@/i18n/locales/zh.json";

const OTHER = ["en", "es", "de", "pt", "nl", "pl", "ja", "zh"] as const;
const LOCALES: Record<string, unknown> = { en, es, de, pt, nl, pl, ja, zh };
const ALL_LOCALES: Record<string, unknown> = { fr, ...LOCALES };

const flatten = (obj: unknown, prefix = "", out: Record<string, string> = {}) => {
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    if (v && typeof v === "object") flatten(v, `${prefix}${k}.`, out);
    else out[`${prefix}${k}`] = String(v);
  }
  return out;
};

const sourceFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(name) && !name.includes(".test.") ? [path] : [];
  });

/** Every French sentence passed to tx("...") anywhere in the app. */
const usedTexts = () => {
  const found = new Set<string>();
  const literal = /"((?:[^"\\]|\\.)*)"/g;
  for (const file of sourceFiles("src")) {
    const code = readFileSync(file, "utf8");
    for (const call of code.matchAll(/\btx\(([^\n]*?)(?:,\s*\{|\))/g)) {
      for (const m of call[1].matchAll(literal)) found.add(JSON.parse(`"${m[1]}"`));
    }
    // Sentences holding a ")" and those marked with txKey() for later display.
    for (const m of code.matchAll(/\b(?:tx|txKey)\(\s*"((?:[^"\\]|\\.)*)"/g)) found.add(JSON.parse(`"${m[1]}"`));
  }
  return [...found];
};

const placeholders = (s: string) => (s.match(/\{\{\w+\}\}/g) ?? []).sort().join(",");

describe("interface translations", () => {
  it("translates every interface sentence into the 8 other languages", () => {
    const texts = usedTexts();
    expect(texts.length).toBeGreaterThan(200);
    const missing = OTHER.flatMap((lang) =>
      texts.filter((text) => !UI_TABLES[lang][text]).map((text) => `${lang}: ${text}`),
    );
    expect(missing).toEqual([]);
  });

  it("keeps the {{placeholders}} of each sentence in every language", () => {
    const broken = OTHER.flatMap((lang) =>
      Object.entries(UI_TABLES[lang])
        .filter(([source, value]) => placeholders(source) !== placeholders(value))
        .map(([source]) => `${lang}: ${source}`),
    );
    expect(broken).toEqual([]);
  });

  it("has every French dictionary entry in the 8 other languages", () => {
    const frKeys = Object.keys(flatten(fr));
    const missing = OTHER.flatMap((lang) => {
      const keys = flatten(LOCALES[lang]);
      return frKeys.filter((k) => !(k in keys)).map((k) => `${lang}: ${k}`);
    });
    expect(missing).toEqual([]);
  });

  it("shows the chosen language and falls back to French", () => {
    expect(translateUiText("Actifs", "en")).toBe("Active");
    expect(translateUiText("{{count}} ans", "en", { count: 7 })).toBe("7 years");
    expect(translateUiText("Actifs", "fr")).toBe("Actifs");
    expect(translateUiText("Actifs", "xx")).toBe("Actifs");
  });

  it("shows S-reptrack instead of a personal name in every public privacy policy", () => {
    for (const [lang, locale] of Object.entries(ALL_LOCALES)) {
      const content = flatten(locale)["privacy.dataController.content"];
      expect(content, lang).toContain("S-reptrack");
      expect(content, lang).not.toContain("F.M. BERTIN");
    }
  });
});
