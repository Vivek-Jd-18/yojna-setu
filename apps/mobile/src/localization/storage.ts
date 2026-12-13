import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';
import {
  DEFAULT_LANGUAGE,
  isSupportedLanguage,
  SupportedLanguageCode,
} from './languages';

const LANGUAGE_STORAGE_KEY = '@yojnasetu/preferred_language';

export async function getSavedLanguage(): Promise<SupportedLanguageCode | null> {
  try {
    const saved = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved && isSupportedLanguage(saved)) {
      return saved;
    }
    return null;
  } catch {
    return null;
  }
}

export async function saveLanguagePreference(
  code: SupportedLanguageCode
): Promise<void> {
  try {
    await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, code);
  } catch {
    // Non-fatal: app continues with in-memory language
  }
}

export function getDeviceLanguage(): SupportedLanguageCode {
  try {
    const locales = Localization.getLocales();
    if (locales.length > 0 && locales[0].languageCode) {
      const code = locales[0].languageCode.toLowerCase();
      if (isSupportedLanguage(code)) {
        return code;
      }
    }
    return DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

export async function resolveInitialLanguage(): Promise<SupportedLanguageCode> {
  const saved = await getSavedLanguage();
  if (saved) {
    return saved;
  }
  return getDeviceLanguage();
}
