import React from 'react';
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { colors, layout, spacing, typography } from '../theme';
import { OutlinedButton, PrimaryButton } from './Button';

export function LoadingIndicator({ message }: { message?: string }) {
  const { t } = useTranslation();
  return (
    <View style={styles.centerBox} accessibilityRole="progressbar">
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.stateText}>{message ?? t('common.loading')}</Text>
    </View>
  );
}

export function EmptyState({
  title,
  description,
  iconName = 'folder-open-outline',
}: {
  title: string;
  description?: string;
  iconName?: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <View style={styles.centerBox}>
      <Ionicons name={iconName} size={36} color={colors.textMuted} />
      <Text style={styles.stateTitle}>{title}</Text>
      {description ? <Text style={styles.stateText}>{description}</Text> : null}
    </View>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.centerBox} accessibilityRole="alert">
      <Ionicons name="alert-circle-outline" size={36} color={colors.error} />
      <Text style={styles.errorText}>{message}</Text>
      {onRetry ? (
        <OutlinedButton
          title={t('common.retry')}
          onPress={onRetry}
          style={styles.retryBtn}
        />
      ) : null}
    </View>
  );
}

export function SuccessMessage({ message }: { message: string }) {
  return (
    <View style={[styles.banner, styles.successBanner]} accessibilityRole="alert">
      <Ionicons name="checkmark-circle" size={20} color={colors.success} />
      <Text style={[styles.bannerText, { color: colors.primaryDark }]}>
        {message}
      </Text>
    </View>
  );
}

export function InfoBanner({
  message,
  tone = 'info',
}: {
  message: string;
  tone?: 'info' | 'warning';
}) {
  const isWarning = tone === 'warning';
  return (
    <View
      style={[
        styles.banner,
        isWarning ? styles.warningBanner : styles.infoBanner,
      ]}
    >
      <Ionicons
        name={isWarning ? 'warning-outline' : 'information-circle-outline'}
        size={20}
        color={isWarning ? colors.warning : colors.info}
      />
      <Text
        style={[
          styles.bannerText,
          { color: isWarning ? colors.warning : colors.secondaryDark },
        ]}
      >
        {message}
      </Text>
    </View>
  );
}

export function ConfirmDialog({
  visible,
  title,
  message,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          <Text style={styles.modalTitle}>{title}</Text>
          <Text style={styles.modalMessage}>{message}</Text>
          <View style={styles.modalActions}>
            <OutlinedButton
              title={t('common.cancel')}
              onPress={onCancel}
              style={styles.modalBtn}
            />
            <PrimaryButton
              title={t('common.confirm')}
              onPress={onConfirm}
              style={styles.modalBtn}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  centerBox: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  stateTitle: {
    ...typography.cardHeading,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  stateText: {
    ...typography.bodySecondary,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  errorText: {
    ...typography.bodySecondary,
    color: colors.error,
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: spacing.xs,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: layout.borderRadiusMd,
  },
  successBanner: {
    backgroundColor: colors.successBackground,
  },
  infoBanner: {
    backgroundColor: colors.infoBackground,
  },
  warningBanner: {
    backgroundColor: colors.warningBackground,
  },
  bannerText: {
    ...typography.bodySecondary,
    flex: 1,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: layout.borderRadiusLg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  modalTitle: {
    ...typography.sectionHeading,
    color: colors.textPrimary,
  },
  modalMessage: {
    ...typography.body,
    color: colors.textSecondary,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  modalBtn: {
    flex: 1,
  },
});
