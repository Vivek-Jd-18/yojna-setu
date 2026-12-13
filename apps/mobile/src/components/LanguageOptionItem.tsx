import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { LanguageOption } from '../localization';
import { colors, layout, spacing, typography } from '../theme';

interface LanguageOptionItemProps {
  language: LanguageOption;
  selected: boolean;
  onSelect: () => void;
}

export function LanguageOptionItem({
  language,
  selected,
  onSelect,
}: LanguageOptionItemProps) {
  const { t } = useTranslation();

  return (
    <Pressable
      onPress={onSelect}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={t('languageSelection.accessibilityHint', {
        language: language.englishName,
      })}
      style={({ pressed }) => [
        styles.container,
        selected && styles.selectedContainer,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.textGroup}>
        <Text style={[styles.nativeName, selected && styles.selectedText]}>
          {language.nativeName}
        </Text>
        <Text style={styles.englishName}>{language.englishName}</Text>
      </View>
      <View style={[styles.indicator, selected && styles.indicatorSelected]}>
        {selected ? (
          <Ionicons name="checkmark" size={18} color={colors.textInverse} />
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 60,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.borderLight,
    borderRadius: layout.borderRadiusMd,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  selectedContainer: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  pressed: {
    opacity: 0.85,
  },
  textGroup: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  nativeName: {
    ...typography.cardHeading,
    color: colors.textPrimary,
  },
  selectedText: {
    color: colors.primaryDark,
  },
  englishName: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  indicator: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  indicatorSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
});
