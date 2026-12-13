import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  InfoBanner,
  PasswordInput,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
} from '../components';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../hooks/useLanguage';
import { authService } from '../services/authService';
import { colors, spacing, typography } from '../theme';
import { isStrongPassword } from '../utils/validation';

export function ResetPasswordScreen() {
  const { t } = useLanguage();
  const { refreshProfile } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleUpdate = async () => {
    setErrorMsg(null);
    if (!isStrongPassword(password)) {
      setErrorMsg(t('phase3.resetSubtitle'));
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg(t('phase3.passwordsMismatch'));
      return;
    }
    setLoading(true);
    try {
      const { error } = await authService.updatePassword(password);
      if (error) {
        setErrorMsg(error.message);
      } else {
        await refreshProfile();
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader title={t('phase3.resetTitle')} />
      <Text style={styles.subtitle}>{t('phase3.resetSubtitle')}</Text>

      {errorMsg ? (
        <View style={styles.banner}>
          <InfoBanner message={errorMsg} tone="warning" />
        </View>
      ) : null}

      <PasswordInput
        label={t('phase3.newPasswordLabel')}
        placeholder={t('phase3.newPasswordLabel')}
        value={password}
        onChangeText={setPassword}
      />

      <PasswordInput
        label={t('phase3.confirmPasswordLabel')}
        placeholder={t('phase3.confirmPasswordLabel')}
        value={confirmPassword}
        onChangeText={setConfirmPassword}
      />

      <PrimaryButton
        title={t('phase3.updatePasswordButton')}
        onPress={() => void handleUpdate()}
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
