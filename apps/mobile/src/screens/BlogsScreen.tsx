import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Card,
  EmptyState,
  ErrorState,
  InfoBanner,
  LoadingIndicator,
  ScreenContainer,
  ScreenHeader,
} from '../components';
import { useLanguage } from '../hooks/useLanguage';
import { RootStackParamList } from '../navigation/types';
import { BlogArticleItem, blogService } from '../services/blogService';
import { colors, spacing, typography } from '../theme';
import { formatDate } from '../utils/formatters';

type Props = NativeStackScreenProps<RootStackParamList, 'Blogs'>;

export function BlogsScreen({ navigation }: Props) {
  const { t, currentLanguage } = useLanguage();
  const [articles, setArticles] = useState<BlogArticleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await blogService.listPublishedArticles(currentLanguage);
      setArticles(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load articles');
    } finally {
      setLoading(false);
    }
  }, [currentLanguage]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('phase11.blogsTitle')}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.section}>
        <InfoBanner message={t('phase11.contentDisclaimer')} />
      </View>

      {loading ? (
        <LoadingIndicator />
      ) : errorMsg ? (
        <ErrorState message={errorMsg} onRetry={() => void load()} />
      ) : articles.length === 0 ? (
        <EmptyState title={t('phase11.noBlogs')} iconName="newspaper-outline" />
      ) : (
        <View style={styles.list}>
          {articles.map((article) => (
            <Card key={article.id}>
              <Text style={styles.category}>{article.category}</Text>
              <Text style={styles.title}>{article.title}</Text>
              {article.short_description ? (
                <Text style={styles.desc}>{article.short_description}</Text>
              ) : null}
              {article.published_at ? (
                <Text style={styles.date}>
                  {formatDate(new Date(article.published_at), currentLanguage)}
                </Text>
              ) : null}
            </Card>
          ))}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: spacing.md,
  },
  list: {
    gap: spacing.md,
  },
  category: {
    ...typography.caption,
    color: colors.secondaryDark,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  title: {
    ...typography.cardHeading,
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },
  desc: {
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
