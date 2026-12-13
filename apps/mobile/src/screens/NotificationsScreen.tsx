import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Card,
  EmptyState,
  ErrorState,
  LoadingIndicator,
  OutlinedButton,
  ScreenContainer,
  ScreenHeader,
} from '../components';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../hooks/useLanguage';
import { RootStackParamList } from '../navigation/types';
import {
  InAppNotification,
  notificationService,
} from '../services/notificationService';
import { colors, spacing, typography } from '../theme';
import { formatDate } from '../utils/formatters';

type Props = NativeStackScreenProps<RootStackParamList, 'Notifications'>;

export function NotificationsScreen({ navigation }: Props) {
  const { t, currentLanguage } = useLanguage();
  const { user } = useAuth();
  const [items, setItems] = useState<InAppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await notificationService.listNotifications(user.id);
      setItems(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load notifications');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleMarkAllRead = async () => {
    if (!user) return;
    await notificationService.markAllAsRead(user.id);
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('phase11.notificationsTitle')}
        onBack={() => navigation.goBack()}
        rightAction={
          items.some((n) => !n.is_read) ? (
            <OutlinedButton
              title={t('phase11.markAllRead')}
              onPress={() => void handleMarkAllRead()}
              style={styles.markBtn}
            />
          ) : undefined
        }
      />

      {loading ? (
        <LoadingIndicator />
      ) : errorMsg ? (
        <ErrorState message={errorMsg} onRetry={() => void load()} />
      ) : items.length === 0 ? (
        <EmptyState
          title={t('phase11.noNotifications')}
          iconName="notifications-outline"
        />
      ) : (
        <View style={styles.list}>
          {items.map((item) => (
            <Card
              key={item.id}
              onPress={async () => {
                if (!item.is_read) {
                  await notificationService.markAsRead(item.id);
                  setItems((prev) =>
                    prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n))
                  );
                }
              }}
              style={!item.is_read ? styles.unreadCard : undefined}
            >
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.body}>{item.message}</Text>
              <Text style={styles.date}>
                {formatDate(new Date(item.created_at), currentLanguage)}
              </Text>
            </Card>
          ))}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  markBtn: {
    minHeight: 38,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  list: {
    gap: spacing.sm,
  },
  unreadCard: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  title: {
    ...typography.cardHeading,
    color: colors.textPrimary,
  },
  body: {
    ...typography.bodySecondary,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  date: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
});
