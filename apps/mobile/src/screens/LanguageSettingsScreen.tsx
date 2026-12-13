import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  LanguageOptionItem,
  ScreenContainer,
  ScreenHeader,
  SuccessMessage,
} from '../components';
import { useLanguage } from '../hooks/useLanguage';
import { SupportedLanguageCode } from '../localization';
import { RootStackParamList } from '../navigation/types';
import { colors, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'LanguageSettings'>;

export function LanguageSettingsScreen({ navigation }: Props) {
  const { currentLanguage, supportedLanguages, changeLanguage, t } = useLanguage();
  const [justUpdated, setJustUpdated] = useState(false);

  const handleSelect = async (code: SupportedLanguageCode) => {
    await changeLanguage(code);
    setJustUpdated(true);
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('languageSettings.title')}
        onBack={() => navigation.goBack()}
      />

      <Text style={styles.subtitle}>{t('languageSettings.subtitle')}</Text>

      {justUpdated ? (
        <View style={styles.bannerWrap}>
          <SuccessMessage message={t('languageSettings.savedConfirmation')} />
        </View>
      ) : null}

      <View style={styles.list} accessibilityRole="radiogroup">
        {supportedLanguages.map((lang) => (
          <LanguageOptionItem
            key={lang.code}
            language={lang}
            selected={currentLanguage === lang.code}
            onSelect={() => {
              void handleSelect(lang.code);
            }}
          />
        ))}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  subtitle: {
    ...typography.bodySecondary,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  bannerWrap: {
    marginBottom: spacing.md,
  },
  list: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
});
