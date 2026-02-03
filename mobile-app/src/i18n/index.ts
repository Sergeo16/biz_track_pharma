import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import fr from './locales/fr.json';
import en from './locales/en.json';
import zh from './locales/zh.json';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      fr: { translation: fr },
      en: { translation: en },
      zh: { translation: zh },
    },
    lng: 'fr',
    fallbackLng: 'fr',
    compatibilityJSON: 'v3', // Utiliser v3 pour éviter le besoin d'Intl.PluralRules
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
