export type SupportedLanguageCode =
  | 'en'
  | 'hi'
  | 'gu'
  | 'mr'
  | 'bn'
  | 'ta'
  | 'te'
  | 'kn';

export interface LanguageOption {
  code: SupportedLanguageCode;
  nativeName: string;
  englishName: string;
  intlLocale: string;
}

export const SUPPORTED_LANGUAGES: readonly LanguageOption[] = [
  { code: 'en', nativeName: 'English', englishName: 'English', intlLocale: 'en-IN' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', intlLocale: 'hi-IN' },
  { code: 'gu', nativeName: 'ગુજરાતી', englishName: 'Gujarati', intlLocale: 'gu-IN' },
  { code: 'mr', nativeName: 'मराठी', englishName: 'Marathi', intlLocale: 'mr-IN' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali', intlLocale: 'bn-IN' },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil', intlLocale: 'ta-IN' },
  { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu', intlLocale: 'te-IN' },
  { code: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada', intlLocale: 'kn-IN' },
] as const;

export const DEFAULT_LANGUAGE: SupportedLanguageCode = 'en';

export function isSupportedLanguage(code: string): code is SupportedLanguageCode {
  return SUPPORTED_LANGUAGES.some((lang) => lang.code === code);
}

export function getIntlLocale(code: SupportedLanguageCode): string {
  const found = SUPPORTED_LANGUAGES.find((lang) => lang.code === code);
  return found ? found.intlLocale : 'en-IN';
}
