export const SUPPORTED_LANGUAGES = ['fr', 'en', 'es', 'de', 'pt', 'nl', 'pl', 'ja', 'zh'] as const;
export const LANGUAGE_KEY = 'language';
/** Present only when the user picked a language themselves. */
export const LANGUAGE_CHOSEN_KEY = 'languageChosen';

const supported = (code: string | null | undefined): string | null => {
  const short = (code ?? '').toLowerCase().split(/[-_]/)[0];
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(short) ? short : null;
};

/**
 * Language shown at launch: the user's own choice, otherwise the device
 * language when the app supports it, otherwise French.
 */
export function pickInitialLanguage(
  saved: string | null,
  chosenByUser: boolean,
  deviceLanguages: readonly string[],
): string {
  if (chosenByUser && supported(saved)) return supported(saved)!;
  for (const lang of deviceLanguages) {
    const match = supported(lang);
    if (match) return match;
  }
  return 'fr';
}

/**
 * The language screen is shown once, in the installed app only, until the
 * user has picked a language; the website keeps its language menu instead.
 */
export function shouldAskLanguage(chosenByUser: boolean, installedApp: boolean): boolean {
  return installedApp && !chosenByUser;
}
