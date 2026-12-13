import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  InfoBanner,
  OutlinedButton,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SuccessMessage,
} from '../components';
import { useLanguage } from '../hooks/useLanguage';
import { RootStackParamList } from '../navigation/types';
import { authService } from '../services/authService';
import { colors, spacing, typography } from '../theme';
import { maskDestination } from '../utils/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'EmailVerification'>;

export function EmailVerificationScreen({ navigation, route }: Props) {
  const { t } = useLanguage();
  const { email } = route.params;
  const [resent, setResent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleResend = async () => {
    setErrorMsg(null);
    setResent(false);
    try {
      const { error } = await authService.resendEmailVerification(email);
      if (error) {
        setErrorMsg(error.message);
      } else {
        setResent(true);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Resend failed');
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('phase3.emailVerifyTitle')}
        onBack={() => navigation.navigate('Login')}
      />

      <Text style={styles.subtitle}>
        {t('phase3.emailVerifySubtitle', { destination: maskDestination(email) })}
      </Text>

      {resent ? (
        <View style={styles.banner}>
          <SuccessMessage message={t('phase3.resetSent')} />
        </View>
      ) : null}

      {errorMsg ? (
        <View style={styles.banner}>
          <InfoBanner message={errorMsg} tone="warning" />
        </View>
      ) : null}

      <View style={styles.actions}>
        <PrimaryButton
          title={t('phase3.backToLogin')}
          onPress={() => navigation.navigate('Login')}
        />
        <OutlinedButton
          title={t('phase3.resendEmail')}
          onPress={() => void handleResend()}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  banner: {
    marginBottom: spacing.md,
  },
  actions: {
    gap: spacing.sm,
  },
});
