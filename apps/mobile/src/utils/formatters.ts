import { getIntlLocale, SupportedLanguageCode } from '../localization/languages';

export function formatCurrencyINR(
  amount: number,
  language: SupportedLanguageCode
): string {
  try {
    return new Intl.NumberFormat(getIntlLocale(language), {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `₹${amount.toLocaleString('en-IN')}`;
  }
}

export function formatNumber(
  value: number,
  language: SupportedLanguageCode
): string {
  try {
    return new Intl.NumberFormat(getIntlLocale(language)).format(value);
  } catch {
    return String(value);
  }
}

export function formatDate(
  date: Date,
  language: SupportedLanguageCode
): string {
  try {
    return new Intl.DateTimeFormat(getIntlLocale(language), {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toDateString();
  }
}
