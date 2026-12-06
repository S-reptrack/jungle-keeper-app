import { fr, enUS, es, de, pt, nl, pl, ja, zhCN, type Locale } from "date-fns/locale";
import i18n from "@/i18n/config";

const LOCALES: Record<string, Locale> = { fr, en: enUS, es, de, pt, nl, pl, ja, zh: zhCN };

/** date-fns locale matching the language chosen in the app (French when unknown). */
export const dateFnsLocale = (): Locale => LOCALES[(i18n.language || "fr").slice(0, 2)] ?? fr;
