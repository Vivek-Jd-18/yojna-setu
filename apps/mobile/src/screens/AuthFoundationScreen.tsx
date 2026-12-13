import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  InfoBanner,
  OutlinedButton,
  PasswordInput,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  TextInput,
} from '../components';
import { useLanguage } from '../hooks/useLanguage';
import { RootStackParamList } from '../navigation/types';
import { colors, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'AuthFoundation'>;

export function AuthFoundationScreen({ navigation }: Props) {
  const { t } = useLanguage();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{
    fullName?: string;
    contact?: string;
    password?: string;
  }>({});

  const validateAndPreview = () => {
    const nextErrors: typeof errors = {};
    if (mode === 'register' && !fullName.trim()) {
      nextErrors.fullName = t('auth.validation.requiredField');
    }
    if (!contact.trim()) {
      nextErrors.contact = t('auth.validation.requiredField');
    } else if (contact.trim().length < 6) {
      nextErrors.contact = t('auth.validation.invalidContact');
    }
    if (!password) {
      nextErrors.password = t('auth.validation.requiredField');
    } else if (password.length < 6) {
      nextErrors.password = t('auth.validation.passwordTooShort');
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      navigation.navigate('HomeDashboard');
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title={mode === 'login' ? t('auth.loginTitle') : t('auth.registerTitle')}
        onBack={() => navigation.goBack()}
      />

      <Text style={styles.subtitle}>{t('auth.subtitle')}</Text>

      <InfoBanner message={t('auth.phase1Notice')} />

      <View style={styles.form}>
        {mode === 'register' && (
          <TextInput
            label={t('auth.fullNameLabel')}
            placeholder={t('auth.fullNamePlaceholder')}
            value={fullName}
            onChangeText={setFullName}
            error={errors.fullName}
          />
        )}

        <TextInput
          label={t('auth.phoneOrEmailLabel')}
          placeholder={t('auth.phoneOrEmailPlaceholder')}
          value={contact}
          onChangeText={setContact}
          keyboardType="email-address"
          autoCapitalize="none"
          error={errors.contact}
        />

        <PasswordInput
          label={t('auth.passwordLabel')}
          placeholder={t('auth.passwordPlaceholder')}
          value={password}
          onChangeText={setPassword}
          error={errors.password}
        />

        <PrimaryButton
          title={
            mode === 'login' ? t('auth.signInButton') : t('auth.registerButton')
          }
          onPress={validateAndPreview}
        />

        <OutlinedButton
          title={
            mode === 'login'
              ? t('auth.switchToRegister')
              : t('auth.switchToLogin')
          }
          onPress={() => {
            setErrors({});
            setMode((prev) => (prev === 'login' ? 'register' : 'login'));
          }}
        />

        <SecondaryButton
          title={t('auth.skipToDemo')}
          onPress={() => navigation.navigate('HomeDashboard')}
        />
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
  form: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
});
