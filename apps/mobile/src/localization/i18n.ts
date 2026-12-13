import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { DEFAULT_LANGUAGE, SupportedLanguageCode } from './languages';
import en from './resources/en.json';
import hi from './resources/hi.json';
import gu from './resources/gu.json';
import mr from './resources/mr.json';
import bn from './resources/bn.json';
import ta from './resources/ta.json';
import te from './resources/te.json';
import kn from './resources/kn.json';

export const resources = {
  en: { translation: en },
  hi: { translation: hi },
  gu: { translation: gu },
  mr: { translation: mr },
  bn: { translation: bn },
  ta: { translation: ta },
  te: { translation: te },
  kn: { translation: kn },
} as const;

export function initI18n(initialLanguage: SupportedLanguageCode = DEFAULT_LANGUAGE) {
  if (i18n.isInitialized) {
    return i18n;
  }

  i18n.use(initReactI18next).init({
    compatibilityJSON: 'v3',
    resources,
    lng: initialLanguage,
    fallbackLng: DEFAULT_LANGUAGE,
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  });

  return i18n;
}

export default i18n;
