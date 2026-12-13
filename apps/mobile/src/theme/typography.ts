import { Platform, TextStyle } from 'react-native';

/**
 * Typography system supporting English and all 8 Indian scripts
 * (Devanagari, Gujarati, Bengali, Tamil, Telugu, Kannada).
 * Uses generous line heights to prevent multi-script clipping.
 */
const fontFamilyBase = Platform.select({
  ios: 'System',
  android: 'Roboto',
  default: 'System',
});

export const typography: Record<string, TextStyle> = {
  screenTitle: {
    fontFamily: fontFamilyBase,
    fontSize: 24,
    lineHeight: 34,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  sectionHeading: {
    fontFamily: fontFamilyBase,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
  },
  cardHeading: {
    fontFamily: fontFamilyBase,
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '600',
  },
  body: {
    fontFamily: fontFamilyBase,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400',
  },
  bodySecondary: {
    fontFamily: fontFamilyBase,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
  },
  label: {
    fontFamily: fontFamilyBase,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '600',
  },
  button: {
    fontFamily: fontFamilyBase,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  caption: {
    fontFamily: fontFamilyBase,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
  },
  error: {
    fontFamily: fontFamilyBase,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
};
