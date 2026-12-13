import React, { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { colors } from '../theme';
import { IconButton } from './IconButton';
import { TextInput, TextInputProps } from './TextInput';

type PasswordInputProps = Omit<TextInputProps, 'secureTextEntry' | 'rightElement'>;

export function PasswordInput(props: PasswordInputProps) {
  const [hidden, setHidden] = useState(true);
  const { t } = useTranslation();

  return (
    <TextInput
      {...props}
      secureTextEntry={hidden}
      autoCapitalize="none"
      rightElement={
        <IconButton
          icon={
            <Ionicons
              name={hidden ? 'eye-outline' : 'eye-off-outline'}
              size={22}
              color={colors.textSecondary}
            />
          }
          accessibilityLabel={t('accessibility.togglePassword')}
          onPress={() => setHidden((prev) => !prev)}
        />
      }
    />
  );
}
