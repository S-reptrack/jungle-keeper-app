import { getTranslationKey } from "@/components/FoodTypePicker";

export type FoodTranslate = (key: string) => string;

/** Localized food name used by both the app exports and the feeding forms. */
export const foodTypeLabel = (type: string, t: FoodTranslate): string =>
  t(`feeding.${getTranslationKey(type)}.title`);

/** Localized prey stage or food variant, with a readable fallback for old custom values. */
export const foodStageLabel = (type: string, stage: string, t: FoodTranslate): string => {
  if (!stage) return "—";
  const key = `feeding.${getTranslationKey(type)}.${stage}`;
  const translated = t(key);
  return translated === key ? stage : translated;
};
