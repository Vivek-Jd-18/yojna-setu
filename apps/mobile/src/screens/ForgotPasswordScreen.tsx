import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  InfoBanner,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SuccessMessage,
  TextInput,
} from '../components';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../hooks/useLanguage';
import { RootStackParamList } from '../navigation/types';
import { authService } from '../services/authService';
import { colors, spacing, typography } from '../theme';
import { isValidEmail } from '../utils/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'ForgotPassword'>;

export function ForgotPasswordScreen({ navigation }: Props) {
  const { t } = useLanguage();
  const { isConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async () => {
    setErrorMsg(null);
    if (!isConfigured) {
      setErrorMsg(t('phase3.supabaseNotConfigured'));
      return;
    }
    if (!isValidEmail(email)) {
      setErrorMsg(t('auth.validation.invalidContact'));
      return;
    }
    setLoading(true);
    try {
      await authService.sendPasswordResetEmail(email);
      // Always show neutral success message to avoid account enumeration
      setSent(true);
    } catch {
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('phase3.forgotTitle')}
        onBack={() => navigation.goBack()}
      />

      <Text style={styles.subtitle}>{t('phase3.forgotSubtitle')}</Text>

      {sent ? (
        <View style={styles.banner}>
          <SuccessMessage message={t('phase3.resetSent')} />
        </View>
      ) : null}

      {errorMsg ? (
        <View style={styles.banner}>
          <InfoBanner message={errorMsg} tone="warning" />
        </View>
      ) : null}

      <TextInput
        label={t('auth.phoneOrEmailLabel')}
        placeholder="name@example.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <PrimaryButton
        title={t('phase3.sendResetLink')}
        onPress={() => void handleSubmit()}
        loading={loading}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  subtitle: {
    ...typography.bodySecondary,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  banner: {
    marginBottom: spacing.md,
  },
});
