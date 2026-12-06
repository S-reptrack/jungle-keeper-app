import i18n from "@/i18n/config";
import fr from "@/i18n/ui/fr.json";
import en from "@/i18n/ui/en.json";
import es from "@/i18n/ui/es.json";
import de from "@/i18n/ui/de.json";
import pt from "@/i18n/ui/pt.json";
import nl from "@/i18n/ui/nl.json";
import pl from "@/i18n/ui/pl.json";
import ja from "@/i18n/ui/ja.json";
import zh from "@/i18n/ui/zh.json";

export { txKey } from "./txKey";

type Table = Record<string, string>;

export const UI_TABLES: Record<string, Table> = { fr, en, es, de, pt, nl, pl, ja, zh };

/** Fills {{name}} placeholders. */
const fill = (text: string, vars?: Record<string, string | number>) =>
  vars ? text.replace(/\{\{(\w+)\}\}/g, (_, k) => String(vars[k] ?? "")) : text;

/** Looks up a French source text in the given language, falling back to French. */
export function translateUiText(
  text: string,
  lang: string,
  vars?: Record<string, string | number>,
): string {
  const code = (lang || "fr").slice(0, 2).toLowerCase();
  return fill(UI_TABLES[code]?.[text] ?? UI_TABLES.fr[text] ?? text, vars);
}

/**
 * Translates a French interface text into the language chosen in the app.
 * The French sentence itself is the key; translations live in src/i18n/ui/<lang>.json.
 */
export function tx(text: string, vars?: Record<string, string | number>): string {
  return translateUiText(text, i18n.language, vars);
}

/** Language code to hand to Intl / toLocaleDateString so dates follow the chosen language. */
export const uiLocale = (): string => i18n.language || "fr";
