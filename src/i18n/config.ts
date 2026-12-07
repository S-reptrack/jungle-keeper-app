import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import fr from './locales/fr.json';
import en from './locales/en.json';
import es from './locales/es.json';
import de from './locales/de.json';
import pt from './locales/pt.json';
import nl from './locales/nl.json';
import pl from './locales/pl.json';
import ja from './locales/ja.json';
import zh from './locales/zh.json';

export const languages = [
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'pt', name: 'Português', flag: '🇵🇹' },
  { code: 'nl', name: 'Nederlands', flag: '🇳🇱' },
  { code: 'pl', name: 'Polski', flag: '🇵🇱' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'zh', name: '简体中文', flag: '🇨🇳' },
];

import { pickInitialLanguage, LANGUAGE_KEY, LANGUAGE_CHOSEN_KEY } from './initialLanguage';

// Langue de départ : choix de l'utilisateur, sinon langue de l'appareil, sinon français.
const deviceLanguages =
  typeof navigator === 'undefined' ? [] : navigator.languages?.length ? navigator.languages : [navigator.language];
const initialLanguage = pickInitialLanguage(
  localStorage.getItem(LANGUAGE_KEY),
  localStorage.getItem(LANGUAGE_CHOSEN_KEY) === '1',
  deviceLanguages,
);

i18n
  .use(initReactI18next)
  .init({
    resources: {
      fr: { translation: fr },
      en: { translation: en },
      es: { translation: es },
      de: { translation: de },
      pt: { translation: pt },
      nl: { translation: nl },
      pl: { translation: pl },
      ja: { translation: ja },
      zh: { translation: zh },
    },
    lng: initialLanguage,
    fallbackLng: 'fr',
    interpolation: {
      escapeValue: false,
    },
  });

i18n.on('languageChanged', (lng) => {
  localStorage.setItem(LANGUAGE_KEY, lng);
});

/** Change la langue à la demande de l'utilisateur et retient ce choix. */
export const setUserLanguage = (code: string) => {
  localStorage.setItem(LANGUAGE_CHOSEN_KEY, '1');
  return i18n.changeLanguage(code);
};

export default i18n;
