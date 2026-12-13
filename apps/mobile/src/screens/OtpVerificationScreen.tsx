import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  InfoBanner,
  OutlinedButton,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  TextInput,
} from '../components';
import { useLanguage } from '../hooks/useLanguage';
import { RootStackParamList } from '../navigation/types';
import { authService } from '../services/authService';
import { colors, spacing, typography } from '../theme';
import { maskDestination } from '../utils/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'OtpVerification'>;

export function OtpVerificationScreen({ navigation, route }: Props) {
  const { t } = useLanguage();
  const { destination } = route.params;
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(60);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleVerify = async () => {
    setErrorMsg(null);
    if (otp.trim().length < 6) {
      setErrorMsg(t('auth.validation.requiredField'));
      return;
    }
    setLoading(true);
    try {
      const { error } = await authService.verifyPhoneOtp(destination, otp);
      if (error) setErrorMsg(error.message);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    setErrorMsg(null);
    try {
      const { error } = await authService.sendPhoneOtp(destination);
      if (error) {
        setErrorMsg(error.message);
      } else {
        setCooldown(60);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t('phase3.smsNotConfigured'));
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('phase3.otpTitle')}
        onBack={() => navigation.goBack()}
      />

      <Text style={styles.subtitle}>
        {t('phase3.otpSubtitle', { destination: maskDestination(destination) })}
      </Text>

      {errorMsg ? (
        <View style={styles.banner}>
          <InfoBanner message={errorMsg} tone="warning" />
        </View>
      ) : null}

      <TextInput
        label={t('phase3.otpLabel')}
        placeholder={t('phase3.otpPlaceholder')}
        value={otp}
        onChangeText={setOtp}
        keyboardType="number-pad"
        maxLength={6}
      />

      <View style={styles.actions}>
        <PrimaryButton
          title={t('phase3.verifyButton')}
          onPress={() => void handleVerify()}
          loading={loading}
        />
        <OutlinedButton
          title={
            cooldown > 0
              ? t('phase3.resendCooldown', { seconds: cooldown })
              : t('phase3.resendOtp')
          }
          onPress={() => void handleResend()}
          disabled={cooldown > 0}
        />
        <OutlinedButton
          title={t('phase3.changePhone')}
          onPress={() => navigation.goBack()}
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
  banner: {
    marginBottom: spacing.md,
  },
  actions: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
});
