import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { useTranslation } from 'react-i18next';
import { colors, spacing, typography } from '../theme';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

const ICON_SIZES = {
  sm: 32,
  md: 44,
  lg: 64,
} as const;

export function Logo({ size = 'md', showWordmark = true }: LogoProps) {
  const { t } = useTranslation();
  const iconSize = ICON_SIZES[size];

  return (
    <View style={styles.container} accessibilityRole="header">
      <Svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 64 64"
        accessibilityLabel={t('common.appName')}
      >
        {/* Clean bridge arch symbolizing connecting citizens to benefits */}
        <Circle cx="32" cy="32" r="30" fill={colors.primaryLight} />
        <Path
          d="M12 40 C18 22, 46 22, 52 40"
          stroke={colors.primary}
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d="M16 44 L48 44"
          stroke={colors.secondary}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <Circle cx="32" cy="21" r="4" fill={colors.secondary} />
      </Svg>
      {showWordmark && (
        <Text
          style={[
            styles.wordmark,
            size === 'lg' ? typography.screenTitle : typography.sectionHeading,
          ]}
        >
          {t('common.appName')}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  wordmark: {
    color: colors.primaryDark,
    fontWeight: '700',
  },
});
