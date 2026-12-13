import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  InfoBanner,
  Logo,
  OutlinedButton,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  TextInput,
} from '../components';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../hooks/useLanguage';
import { authService } from '../services/authService';
import { colors, spacing, typography } from '../theme';

export function OnboardingScreen() {
  const { t, currentLanguage } = useLanguage();
  const { user, profile, refreshProfile } = useAuth();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [occupation, setOccupation] = useState('');
  const [incomeBracket, setIncomeBracket] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const completeOnboarding = async () => {
    if (!user) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      await authService.updateProfileOnboarding(user.id, {
        full_name: fullName.trim() || null,
        preferred_language: currentLanguage,
        occupation: occupation.trim() || null,
        income_bracket: incomeBracket.trim() || null,
        onboarding_completed: true,
        onboarding_completed_at: new Date().toISOString(),
      });
      await refreshProfile();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title={`${step} / 4`}
        onBack={step > 1 ? () => setStep((s) => (s - 1) as 1 | 2 | 3 | 4) : undefined}
      />

      {errorMsg ? (
        <View style={styles.banner}>
          <InfoBanner message={errorMsg} tone="warning" />
        </View>
      ) : null}

      {step === 1 && (
        <View style={styles.stepBox}>
          <Logo size="lg" />
          <Text style={styles.title}>{t('phase3.onboarding.step1Title')}</Text>
          <Text style={styles.body}>{t('phase3.onboarding.step1Body')}</Text>
          <PrimaryButton title={t('common.continue')} onPress={() => setStep(2)} />
        </View>
      )}

      {step === 2 && (
        <View style={styles.stepBox}>
          <Text style={styles.title}>{t('phase3.onboarding.step2Title')}</Text>
          <Text style={styles.body}>{t('phase3.onboarding.step2Subtitle')}</Text>
          <TextInput
            label={t('auth.fullNameLabel')}
            placeholder={t('auth.fullNamePlaceholder')}
            value={fullName}
            onChangeText={setFullName}
          />
          <PrimaryButton title={t('common.continue')} onPress={() => setStep(3)} />
        </View>
      )}

      {step === 3 && (
        <View style={styles.stepBox}>
          <Text style={styles.title}>{t('phase3.onboarding.step3Title')}</Text>
          <Text style={styles.body}>{t('phase3.onboarding.step3Subtitle')}</Text>
          <TextInput
            label={t('phase3.onboarding.occupationLabel')}
            placeholder={t('phase3.onboarding.occupationPlaceholder')}
            value={occupation}
            onChangeText={setOccupation}
          />
          <TextInput
            label={t('phase3.onboarding.incomeLabel')}
            placeholder={t('phase3.onboarding.incomePlaceholder')}
            value={incomeBracket}
            onChangeText={setIncomeBracket}
          />
          <PrimaryButton title={t('common.continue')} onPress={() => setStep(4)} />
          <OutlinedButton title={t('phase3.onboarding.skipButton')} onPress={() => setStep(4)} />
        </View>
      )}

      {step === 4 && (
        <View style={styles.stepBox}>
          <Text style={styles.title}>{t('phase3.onboarding.step4Title')}</Text>
          <Text style={styles.body}>{t('phase3.onboarding.step4Body')}</Text>
          <PrimaryButton
            title={t('phase3.onboarding.finishButton')}
            onPress={() => void completeOnboarding()}
            loading={loading}
          />
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginBottom: spacing.md,
  },
  stepBox: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  title: {
    ...typography.screenTitle,
    color: colors.textPrimary,
  },
  body: {
    ...typography.body,
    color: colors.textSecondary,
  },
});
