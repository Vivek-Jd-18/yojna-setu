import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  InfoBanner,
  OutlinedButton,
  PasswordInput,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  TextInput,
} from '../components';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../hooks/useLanguage';
import { RootStackParamList } from '../navigation/types';
import { authService } from '../services/authService';
import { spacing } from '../theme';
import { isValidEmail } from '../utils/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { t } = useLanguage();
  const { isConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async () => {
    setErrorMsg(null);
    if (!isConfigured) {
      setErrorMsg(t('phase3.supabaseNotConfigured'));
      return;
    }
    if (!isValidEmail(email) || !password) {
      setErrorMsg(t('auth.validation.invalidContact'));
      return;
    }
    setLoading(true);
    try {
      const { error } = await authService.signInWithEmail(email, password);
      if (error) {
        setErrorMsg(error.message);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('auth.loginTitle')}
        onBack={() => navigation.goBack()}
      />

      {!isConfigured ? (
        <View style={styles.banner}>
          <InfoBanner message={t('phase3.supabaseNotConfigured')} tone="warning" />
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

      <PasswordInput
        label={t('auth.passwordLabel')}
        placeholder={t('auth.passwordPlaceholder')}
        value={password}
        onChangeText={setPassword}
      />

      <View style={styles.actions}>
        <PrimaryButton
          title={t('auth.signInButton')}
          onPress={() => void handleLogin()}
          loading={loading}
        />
        <OutlinedButton
          title={t('phase3.forgotTitle')}
          onPress={() => navigation.navigate('ForgotPassword')}
        />
        <OutlinedButton
          title={t('auth.switchToRegister')}
          onPress={() => navigation.navigate('Register')}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginBottom: spacing.md,
  },
  actions: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
});
