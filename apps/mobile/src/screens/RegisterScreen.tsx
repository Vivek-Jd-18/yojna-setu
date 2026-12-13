import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Checkbox,
  InfoBanner,
  OutlinedButton,
  PasswordInput,
  PrimaryButton,
  RadioOption,
  ScreenContainer,
  ScreenHeader,
  TextInput,
} from '../components';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../hooks/useLanguage';
import { RootStackParamList } from '../navigation/types';
import { authService } from '../services/authService';
import { colors, spacing, typography } from '../theme';
import {
  isStrongPassword,
  isValidEmail,
  normalizeIndianPhone,
} from '../utils/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const { t, currentLanguage } = useLanguage();
  const { isConfigured, setPendingVerification } = useAuth();
  const [method, setMethod] = useState<'email' | 'phone'>('email');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleRegister = async () => {
    setFormError(null);
    if (!isConfigured) {
      setFormError(t('phase3.supabaseNotConfigured'));
      return;
    }
    if (!fullName.trim()) {
      setFormError(t('auth.validation.requiredField'));
      return;
    }
    if (!acceptedTerms) {
      setFormError(t('phase3.consentRequired'));
      return;
    }

    if (method === 'phone') {
      const normalized = normalizeIndianPhone(phone);
      if (!normalized) {
        setFormError(t('auth.validation.invalidContact'));
        return;
      }
      setLoading(true);
      try {
        const { error } = await authService.sendPhoneOtp(normalized);
        if (error) {
          setFormError(error.message);
        } else {
          setPendingVerification('phone_verification_pending', normalized);
          navigation.navigate('OtpVerification', { destination: normalized });
        }
      } catch (err) {
        setFormError(err instanceof Error ? err.message : t('phase3.smsNotConfigured'));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!isValidEmail(email)) {
      setFormError(t('auth.validation.invalidContact'));
      return;
    }
    if (!isStrongPassword(password)) {
      setFormError(t('phase3.resetSubtitle'));
      return;
    }
    if (password !== confirmPassword) {
      setFormError(t('phase3.passwordsMismatch'));
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await authService.signUpWithEmail({
        email,
        password,
        fullName,
        preferredLanguage: currentLanguage,
      });
      if (error) {
        setFormError(error.message);
      } else if (!data.session) {
        setPendingVerification('email_verification_pending', email.trim());
        navigation.navigate('EmailVerification', { email: email.trim() });
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('auth.registerTitle')}
        onBack={() => navigation.goBack()}
      />

      {!isConfigured ? (
        <View style={styles.banner}>
          <InfoBanner message={t('phase3.supabaseNotConfigured')} tone="warning" />
        </View>
      ) : null}

      {formError ? (
        <View style={styles.banner}>
          <InfoBanner message={formError} tone="warning" />
        </View>
      ) : null}

      <View style={styles.methodRow}>
        <RadioOption
          label="Email"
          selected={method === 'email'}
          onSelect={() => setMethod('email')}
        />
        <RadioOption
          label="Mobile (+91)"
          selected={method === 'phone'}
          onSelect={() => setMethod('phone')}
        />
      </View>

      {method === 'phone' ? (
        <View style={styles.banner}>
          <InfoBanner message={t('phase3.smsNotConfigured')} />
        </View>
      ) : null}

      <TextInput
        label={t('auth.fullNameLabel')}
        placeholder={t('auth.fullNamePlaceholder')}
        value={fullName}
        onChangeText={setFullName}
      />

      {method === 'email' ? (
        <>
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
          <PasswordInput
            label={t('phase3.confirmPasswordLabel')}
            placeholder={t('phase3.confirmPasswordLabel')}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
        </>
      ) : (
        <TextInput
          label={t('auth.phoneOrEmailLabel')}
          placeholder="+91 9876543210"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />
      )}

      <Checkbox
        label={t('phase3.consentLabel')}
        checked={acceptedTerms}
        onToggle={() => setAcceptedTerms((prev) => !prev)}
      />

      <View style={styles.actions}>
        <PrimaryButton
          title={t('auth.registerButton')}
          onPress={() => void handleRegister()}
          loading={loading}
        />
        <OutlinedButton
          title={t('auth.switchToLogin')}
          onPress={() => navigation.navigate('Login')}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginBottom: spacing.md,
  },
  methodRow: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginBottom: spacing.sm,
  },
  actions: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
});
