import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import type { EligibilityOutcome } from '../../../../packages/shared/eligibility/types';
import { PublicSchemeItem } from '../services/discoveryService';
import { colors, layout, spacing, typography } from '../theme';
import { Card } from './Card';
import { OutlinedButton, PrimaryButton } from './Button';

interface SchemeCardProps {
  scheme: PublicSchemeItem;
  outcome?: EligibilityOutcome;
  isSaved: boolean;
  onToggleSave: () => void;
  onViewDetails: () => void;
}

const OUTCOME_BADGE: Record<
  EligibilityOutcome,
  { bg: string; fg: string; icon: keyof typeof Ionicons.glyphMap }
> = {
  ELIGIBLE: { bg: colors.successBackground, fg: colors.primaryDark, icon: 'checkmark-circle' },
  POTENTIALLY_ELIGIBLE: { bg: colors.infoBackground, fg: colors.secondaryDark, icon: 'help-circle' },
  NOT_ELIGIBLE: { bg: colors.errorBackground, fg: colors.error, icon: 'close-circle' },
  UNABLE_TO_DETERMINE: { bg: colors.warningBackground, fg: colors.warning, icon: 'information-circle' },
};

export function SchemeCard({
  scheme,
  outcome,
  isSaved,
  onToggleSave,
  onViewDetails,
}: SchemeCardProps) {
  const { t } = useTranslation();
  const badge = outcome ? OUTCOME_BADGE[outcome] : null;

  return (
    <Card style={styles.card}>
      <View style={styles.badgesRow}>
        <View style={styles.levelBadge}>
          <Text style={styles.levelText}>
            {scheme.scheme_level === 'central'
              ? t('phase8.centralLabel')
              : t('phase8.stateLabel')}
          </Text>
        </View>
        {scheme.category_name ? (
          <Text style={styles.categoryText}>{scheme.category_name}</Text>
        ) : null}
      </View>

      <Text style={styles.title}>{scheme.scheme_name}</Text>

      {scheme.short_description ? (
        <Text style={styles.desc} numberOfLines={3}>
          {scheme.short_description}
        </Text>
      ) : null}

      {badge && outcome ? (
        <View style={[styles.outcomeBadge, { backgroundColor: badge.bg }]}>
          <Ionicons name={badge.icon} size={16} color={badge.fg} />
          <Text style={[styles.outcomeText, { color: badge.fg }]}>
            {t(`phase8.outcomes.${outcome}`)}
          </Text>
        </View>
      ) : null}

      <View style={styles.actions}>
        <OutlinedButton
          title={isSaved ? t('phase8.savedScheme') : t('phase8.saveScheme')}
          onPress={onToggleSave}
          style={styles.actionBtn}
        />
        <PrimaryButton
          title={t('phase8.viewDetails')}
          onPress={onViewDetails}
          style={styles.actionBtn}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.xs + 2,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  levelBadge: {
    backgroundColor: colors.surfaceSubtle,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: layout.borderRadiusSm,
  },
  levelText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  categoryText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  title: {
    ...typography.cardHeading,
    color: colors.textPrimary,
  },
  desc: {
    ...typography.bodySecondary,
    color: colors.textSecondary,
  },
  outcomeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: layout.borderRadiusSm,
    marginTop: spacing.xs,
  },
  outcomeText: {
    ...typography.caption,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  actionBtn: {
    flex: 1,
    minHeight: 42,
    paddingVertical: spacing.xs,
  },
});
