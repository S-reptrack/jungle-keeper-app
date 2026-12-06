/**
 * Marks a French text that is translated later, at display time, with tx(value).
 * Use it where tx() cannot run yet (module-level tables, form schemas), so the
 * translation test still checks the text exists in every language.
 */
export const txKey = (text: string): string => text;
