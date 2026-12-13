import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Card,
  InfoBanner,
  Logo,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
} from '../components';
import { useLanguage } from '../hooks/useLanguage';
import { RootStackParamList } from '../navigation/types';
import { colors, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'WelcomeIntro'>;

export function WelcomeIntroScreen({ navigation }: Props) {
  const { t } = useLanguage();

  return (
    <ScreenContainer>
      <ScreenHeader title="" onBack={() => navigation.goBack()} />

      <View style={styles.hero}>
        <Logo size="lg" />
        <Text style={styles.title} accessibilityRole="header">
          {t('welcome.title')}
        </Text>
        <Text style={styles.description}>{t('welcome.description')}</Text>
      </View>

      <View style={styles.cards}>
        <Card style={styles.featureCard}>
          <View style={styles.cardRow}>
            <Ionicons name="people-outline" size={26} color={colors.primary} />
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>{t('welcome.point1Title')}</Text>
              <Text style={styles.cardBody}>{t('welcome.point1Body')}</Text>
            </View>
          </View>
        </Card>

        <Card style={styles.featureCard}>
          <View style={styles.cardRow}>
            <Ionicons
              name="checkmark-done-circle-outline"
              size={26}
              color={colors.secondary}
            />
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>{t('welcome.point2Title')}</Text>
              <Text style={styles.cardBody}>{t('welcome.point2Body')}</Text>
            </View>
          </View>
        </Card>
      </View>

      <InfoBanner message={t('welcome.disclaimer')} />

      <View style={styles.footer}>
        <PrimaryButton
          title={t('welcome.getStarted')}
          onPress={() => navigation.navigate('AuthFoundation')}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.screenTitle,
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },
  description: {
    ...typography.body,
    color: colors.textSecondary,
  },
  cards: {
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  featureCard: {
    padding: spacing.md,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  cardText: {
    flex: 1,
    gap: spacing.xs,
  },
  cardTitle: {
    ...typography.cardHeading,
    color: colors.textPrimary,
  },
  cardBody: {
    ...typography.bodySecondary,
    color: colors.textSecondary,
  },
  footer: {
    marginTop: 'auto',
    paddingTop: spacing.lg,
  },
});
