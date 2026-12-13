/**
 * YojnaSetu Color System
 * Light background with restrained green and blue accents.
 * Designed for high contrast, accessibility, and trust.
 */
export const colors = {
  // Brand & Accents
  primary: '#15803D', // Trustworthy welfare green
  primaryLight: '#DCFCE7',
  primaryDark: '#166534',
  secondary: '#1D4ED8', // Clear civic blue
  secondaryLight: '#DBEAFE',
  secondaryDark: '#1E40AF',
  accent: '#0284C7',

  // Backgrounds & Surfaces
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceSubtle: '#F1F5F9',

  // Text
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  textInverse: '#FFFFFF',

  // Borders & Dividers
  border: '#CBD5E1',
  borderLight: '#E2E8F0',
  divider: '#E2E8F0',

  // Semantic States
  success: '#15803D',
  successBackground: '#DCFCE7',
  warning: '#B45309',
  warningBackground: '#FEF3C7',
  error: '#B91C1C',
  errorBackground: '#FEE2E2',
  info: '#1D4ED8',
  infoBackground: '#DBEAFE',

  // Interactive States
  disabled: '#CBD5E1',
  disabledText: '#64748B',
  pressedOverlay: 'rgba(15, 23, 42, 0.06)',
} as const;

export type ColorToken = keyof typeof colors;
