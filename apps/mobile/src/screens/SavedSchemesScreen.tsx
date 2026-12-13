import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  EmptyState,
  ErrorState,
  InfoBanner,
  LoadingIndicator,
  SchemeCard,
  ScreenContainer,
  ScreenHeader,
} from '../components';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../hooks/useLanguage';
import { RootStackParamList } from '../navigation/types';
import { savedSchemesService, SavedSchemeItem } from '../services/savedSchemesService';
import { spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'SavedSchemes'>;

export function SavedSchemesScreen({ navigation }: Props) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [items, setItems] = useState<SavedSchemeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadSaved = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await savedSchemesService.listSavedSchemes(user.id);
      setItems(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load saved schemes');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadSaved();
  }, [loadSaved]);

  const handleRemove = async (schemeId: string) => {
    if (!user) return;
    await savedSchemesService.removeSavedScheme(user.id, schemeId);
    setItems((prev) => prev.filter((item) => item.scheme_id !== schemeId));
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('home.savedTitle')}
        onBack={() => navigation.goBack()}
      />

      {loading ? (
        <LoadingIndicator />
      ) : errorMsg ? (
        <ErrorState message={errorMsg} onRetry={() => void loadSaved()} />
      ) : items.length === 0 ? (
        <EmptyState
          title={t('home.savedTitle')}
          description={t('home.savedEmpty')}
          iconName="bookmark-outline"
        />
      ) : (
        <View style={styles.list}>
          {items.map((item) => (
            <View key={item.id} style={styles.itemWrap}>
              {item.schemes.status !== 'published' ? (
                <InfoBanner
                  message={t('phase8.inactiveSavedNotice', {
                    status: item.schemes.status,
                  })}
                  tone="warning"
                />
              ) : null}
              <SchemeCard
                scheme={{
                  id: item.schemes.id,
                  scheme_code: '',
                  scheme_name: item.schemes.scheme_name,
                  short_description: item.schemes.short_description,
                  description: '',
                  scheme_level: item.schemes.scheme_level,
                  category_id: null,
                  category_name: null,
                  benefit_summary: item.schemes.benefit_summary,
                  last_verified_at: null,
                  updated_at: item.created_at,
                  status: item.schemes.status,
                }}
                isSaved
                onToggleSave={() => void handleRemove(item.scheme_id)}
                onViewDetails={() => {}}
              />
            </View>
          ))}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.md,
    paddingBottom: spacing.lg,
  },
  itemWrap: {
    gap: spacing.xs,
  },
});
