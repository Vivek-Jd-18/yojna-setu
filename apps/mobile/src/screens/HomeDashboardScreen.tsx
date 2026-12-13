import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  BottomNavBar,
  BottomNavItem,
  Card,
  EmptyState,
  InfoBanner,
  Logo,
  OutlinedButton,
  ScreenContainer,
  SearchInput,
  SectionHeading,
} from '../components';
import { useLanguage } from '../hooks/useLanguage';
import { RootStackParamList } from '../navigation/types';
import { colors, layout, spacing, typography } from '../theme';
import { formatCurrencyINR } from '../utils/formatters';

type Props = NativeStackScreenProps<RootStackParamList, 'HomeDashboard'>;

export function HomeDashboardScreen({ navigation }: Props) {
  const { t, currentLanguage } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('home');

  const navItems: readonly BottomNavItem[] = [
    { key: 'home', label: t('navigation.home'), icon: 'home-outline', activeIcon: 'home' },
    { key: 'discover', label: t('navigation.discover'), icon: 'compass-outline', activeIcon: 'compass' },
    { key: 'saved', label: t('navigation.saved'), icon: 'bookmark-outline', activeIcon: 'bookmark' },
    { key: 'settings', label: t('navigation.settings'), icon: 'settings-outline', activeIcon: 'settings' },
  ];

  const categories = [
    { key: 'agriculture', label: t('home.categories.agriculture'), icon: 'leaf-outline' as const },
    { key: 'education', label: t('home.categories.education'), icon: 'school-outline' as const },
    { key: 'healthcare', label: t('home.categories.healthcare'), icon: 'medkit-outline' as const },
    { key: 'womenChild', label: t('home.categories.womenChild'), icon: 'heart-outline' as const },
  ];

  return (
    <View style={styles.root}>
      <ScreenContainer>
        <View style={styles.topBar}>
          <Logo size="sm" />
          <OutlinedButton
            title={t('home.languageSettingsButton')}
            onPress={() => navigation.navigate('LanguageSettings')}
            style={styles.langBtn}
          />
        </View>

        <View style={styles.greetingBox}>
          <Text style={styles.greeting}>{t('home.greeting')}</Text>
          <Text style={styles.subtitle}>{t('home.subtitle')}</Text>
        </View>

        <View style={styles.section}>
          <SearchInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={t('home.searchPlaceholder')}
          />
        </View>

        <View style={styles.section}>
          <SectionHeading title={t('home.categoriesTitle')} />
          <View style={styles.categoryGrid}>
            {categories.map((cat) => (
              <Card key={cat.key} style={styles.categoryCard}>
                <Ionicons name={cat.icon} size={24} color={colors.primary} />
                <Text style={styles.categoryLabel}>{cat.label}</Text>
              </Card>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeading title={t('home.familyTitle')} />
          <Card>
            <EmptyState
              iconName="people-outline"
              title={t('home.familyTitle')}
              description={t('home.familyEmpty')}
            />
          </Card>
        </View>

        <View style={styles.section}>
          <SectionHeading title={t('home.recommendedTitle')} />
          <View style={styles.schemeList}>
            <Card>
              <Text style={styles.sampleTag}>{t('common.sampleBadge')}</Text>
              <Text style={styles.schemeTitle}>{t('home.sampleScheme1Title')}</Text>
              <Text style={styles.schemeDesc}>
                {t('home.sampleScheme1Desc')} ({formatCurrencyINR(12000, currentLanguage)})
              </Text>
            </Card>
            <Card>
              <Text style={styles.sampleTag}>{t('common.sampleBadge')}</Text>
              <Text style={styles.schemeTitle}>{t('home.sampleScheme2Title')}</Text>
              <Text style={styles.schemeDesc}>
                {t('home.sampleScheme2Desc')} ({formatCurrencyINR(6000, currentLanguage)})
              </Text>
            </Card>
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeading title={t('home.savedTitle')} />
          <Card>
            <Text style={styles.emptyText}>{t('home.savedEmpty')}</Text>
          </Card>
        </View>

        <View style={styles.section}>
          <SectionHeading title={t('home.helpfulInfoTitle')} />
          <InfoBanner message={t('home.helpfulInfoBody')} />
        </View>
      </ScreenContainer>

      <BottomNavBar
        items={navItems}
        activeKey={activeTab}
        onSelect={(key) => {
          setActiveTab(key);
          if (key === 'settings') {
            navigation.navigate('LanguageSettings');
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  langBtn: {
    paddingHorizontal: spacing.md,
    minHeight: 40,
  },
  greetingBox: {
    marginBottom: spacing.md,
  },
  greeting: {
    ...typography.screenTitle,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.bodySecondary,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  section: {
    marginBottom: spacing.lg,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  categoryCard: {
    width: '48%',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  categoryLabel: {
    ...typography.label,
    color: colors.textPrimary,
  },
  schemeList: {
    gap: spacing.sm,
  },
  sampleTag: {
    ...typography.caption,
    color: colors.secondaryDark,
    backgroundColor: colors.secondaryLight,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: layout.borderRadiusSm,
    marginBottom: spacing.xs,
    fontWeight: '600',
  },
  schemeTitle: {
    ...typography.cardHeading,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  schemeDesc: {
    ...typography.bodySecondary,
    color: colors.textSecondary,
  },
  emptyText: {
    ...typography.bodySecondary,
    color: colors.textMuted,
  },
});
