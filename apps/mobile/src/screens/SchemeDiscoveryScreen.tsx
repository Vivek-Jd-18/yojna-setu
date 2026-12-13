import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  EmptyState,
  ErrorState,
  LoadingIndicator,
  OutlinedButton,
  SchemeCard,
  ScreenContainer,
  ScreenHeader,
  SearchInput,
} from '../components';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../hooks/useLanguage';
import { RootStackParamList } from '../navigation/types';
import { discoveryService, PublicSchemeItem } from '../services/discoveryService';
import { savedSchemesService } from '../services/savedSchemesService';
import { colors, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'SchemeDiscovery'>;

export function SchemeDiscoveryScreen({ navigation }: Props) {
  const { t, currentLanguage } = useLanguage();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState<'central' | 'state' | ''>('');
  const [sortBy, setSortBy] = useState<'recent' | 'alphabetical'>('recent');
  const [schemes, setSchemes] = useState<PublicSchemeItem[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await discoveryService.searchPublishedSchemes({
        language: currentLanguage,
        search,
        level,
        sortBy,
        page: 1,
        pageSize: 20,
      });
      setSchemes(res.items);

      if (user) {
        const saved = await savedSchemesService.listSavedSchemes(user.id);
        setSavedIds(new Set(saved.map((s) => s.scheme_id)));
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load schemes');
    } finally {
      setLoading(false);
    }
  }, [currentLanguage, search, level, sortBy, user]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const toggleSave = async (schemeId: string) => {
    if (!user) return;
    if (savedIds.has(schemeId)) {
      await savedSchemesService.removeSavedScheme(user.id, schemeId);
      setSavedIds((prev) => {
        const next = new Set(prev);
        next.delete(schemeId);
        return next;
      });
    } else {
      await savedSchemesService.saveScheme(user.id, schemeId);
      setSavedIds((prev) => new Set(prev).add(schemeId));
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('navigation.discover')}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.controls}>
        <SearchInput
          value={search}
          onChangeText={setSearch}
          placeholder={t('home.searchPlaceholder')}
        />
        <View style={styles.filterRow}>
          <OutlinedButton
            title={
              level === 'central'
                ? t('phase8.centralLabel')
                : level === 'state'
                ? t('phase8.stateLabel')
                : t('phase8.allLevels')
            }
            onPress={() =>
              setLevel((prev) =>
                prev === '' ? 'central' : prev === 'central' ? 'state' : ''
              )
            }
            style={styles.filterBtn}
          />
          <OutlinedButton
            title={
              sortBy === 'recent'
                ? t('phase8.sortRecent')
                : t('phase8.sortAlpha')
            }
            onPress={() =>
              setSortBy((prev) => (prev === 'recent' ? 'alphabetical' : 'recent'))
            }
            style={styles.filterBtn}
          />
        </View>
      </View>

      {loading ? (
        <LoadingIndicator />
      ) : errorMsg ? (
        <ErrorState message={errorMsg} onRetry={() => void loadData()} />
      ) : schemes.length === 0 ? (
        <EmptyState
          title={t('phase8.noSchemesFound')}
          iconName="search-outline"
        />
      ) : (
        <View style={styles.list}>
          {schemes.map((item) => (
            <SchemeCard
              key={item.id}
              scheme={item}
              isSaved={savedIds.has(item.id)}
              onToggleSave={() => void toggleSave(item.id)}
              onViewDetails={() => {}}
            />
          ))}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  controls: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  filterBtn: {
    flex: 1,
    minHeight: 40,
    paddingVertical: spacing.xs,
  },
  list: {
    gap: spacing.md,
    paddingBottom: spacing.lg,
  },
});
