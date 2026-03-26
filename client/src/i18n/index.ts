import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import tr from './locales/tr.json';
import en from './locales/en.json';
import ar from './locales/ar.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      tr: { translation: tr },
      en: { translation: en },
      ar: { translation: ar },
    },
    fallbackLng: 'tr',
    supportedLngs: ['tr', 'en', 'ar'],
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'toya_lang',
      caches: ['localStorage'],
    },
    interpolation: { escapeValue: false },
  });

// RTL ayarı başlangıçta uygula
const applyDir = (lang: string) => {
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.lang = lang;
};

applyDir(i18n.language);
i18n.on('languageChanged', applyDir);

export default i18n;
