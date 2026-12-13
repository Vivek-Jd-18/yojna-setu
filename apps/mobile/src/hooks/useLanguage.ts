import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  DEFAULT_LANGUAGE,
  isSupportedLanguage,
  SUPPORTED_LANGUAGES,
  SupportedLanguageCode,
} from '../localization/languages';
import { saveLanguagePreference } from '../localization/storage';

export function useLanguage() {
  const { i18n, t } = useTranslation();

  const currentLanguage: SupportedLanguageCode = isSupportedLanguage(i18n.language)
    ? i18n.language
    : DEFAULT_LANGUAGE;

  const changeLanguage = useCallback(
    async (code: SupportedLanguageCode) => {
      await i18n.changeLanguage(code);
      await saveLanguagePreference(code);
    },
    [i18n]
  );

  return {
    currentLanguage,
    supportedLanguages: SUPPORTED_LANGUAGES,
    changeLanguage,
    t,
  };
}
