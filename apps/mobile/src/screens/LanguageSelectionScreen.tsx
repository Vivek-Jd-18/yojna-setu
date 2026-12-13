import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  LanguageOptionItem,
  Logo,
  PrimaryButton,
  ScreenContainer,
} from '../components';
import { useLanguage } from '../hooks/useLanguage';
import { RootStackParamList } from '../navigation/types';
import { colors, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'LanguageSelection'>;

export function LanguageSelectionScreen({ navigation }: Props) {
  const { currentLanguage, supportedLanguages, changeLanguage, t } = useLanguage();

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Logo size="md" />
      </View>

      <View style={styles.intro}>
        <Text style={styles.title} accessibilityRole="header">
          {t('languageSelection.title')}
        </Text>
        <Text style={styles.subtitle}>{t('languageSelection.subtitle')}</Text>
      </View>

      <View style={styles.list} accessibilityRole="radiogroup">
        {supportedLanguages.map((lang) => (
          <LanguageOptionItem
            key={lang.code}
            language={lang}
            selected={currentLanguage === lang.code}
            onSelect={() => {
              void changeLanguage(lang.code);
            }}
          />
        ))}
      </View>

      <View style={styles.footer}>
        <PrimaryButton
          title={t('common.continue')}
          onPress={() => navigation.navigate('WelcomeIntro')}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: spacing.lg,
  },
  intro: {
    marginBottom: spacing.md,
  },
  title: {
    ...typography.screenTitle,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.bodySecondary,
    color: colors.textSecondary,
  },
  list: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  footer: {
    marginTop: 'auto',
    paddingTop: spacing.sm,
  },
});
