import React, { useCallback, useEffect, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Card,
  Checkbox,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  InfoBanner,
  LoadingIndicator,
  OutlinedButton,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SectionHeading,
} from '../components';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../hooks/useLanguage';
import { RootStackParamList } from '../navigation/types';
import { SchemeDetailData, schemeDetailService } from '../services/schemeDetailService';
import { colors, spacing, typography } from '../theme';
import { formatDate } from '../utils/formatters';

type Props = NativeStackScreenProps<RootStackParamList, 'SchemeDetail'>;

export function SchemeDetailScreen({ navigation, route }: Props) {
  const { schemeId } = route.params;
  const { t, currentLanguage } = useLanguage();
  const { user } = useAuth();
  const [scheme, setScheme] = useState<SchemeDetailData | null>(null);
  const [preparedDocs, setPreparedDocs] = useState<Set<string>>(new Set());
  const [pendingUrl, setPendingUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await schemeDetailService.getPublishedSchemeDetail(
        schemeId,
        currentLanguage
      );
      setScheme(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load scheme details');
    } finally {
      setLoading(false);
    }
  }, [schemeId, currentLanguage]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const toggleDoc = async (docId: string) => {
    const nextPrepared = !preparedDocs.has(docId);
    setPreparedDocs((prev) => {
      const next = new Set(prev);
      if (nextPrepared) next.add(docId);
      else next.delete(docId);
      return next;
    });
    if (user) {
      await schemeDetailService.toggleDocumentPrepared({
        userId: user.id,
        schemeId,
        documentId: docId,
        isPrepared: nextPrepared,
      });
    }
  };

  if (loading) {
    return (
      <ScreenContainer scrollable={false}>
        <ScreenHeader title={t('phase9.schemeDetails')} onBack={() => navigation.goBack()} />
        <LoadingIndicator />
      </ScreenContainer>
    );
  }

  if (errorMsg || !scheme) {
    return (
      <ScreenContainer scrollable={false}>
        <ScreenHeader title={t('phase9.schemeDetails')} onBack={() => navigation.goBack()} />
        <ErrorState message={errorMsg ?? 'Scheme not found'} onRetry={() => void loadDetail()} />
      </ScreenContainer>
    );
  }

  const officialUrl = scheme.official_application_url || scheme.official_information_url;

  return (
    <ScreenContainer>
      <ScreenHeader
        title={scheme.scheme_name}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.metaRow}>
        <Text style={styles.metaText}>
          {scheme.scheme_level === 'central' ? t('phase8.centralLabel') : t('phase8.stateLabel')}
        </Text>
        {scheme.last_verified_at ? (
          <Text style={styles.metaText}>
            {t('phase9.lastVerified', {
              date: formatDate(new Date(scheme.last_verified_at), currentLanguage),
            })}
          </Text>
        ) : null}
      </View>

      <View style={styles.section}>
        <OutlinedButton
          title={t('phase9.shareScheme')}
          onPress={() => void schemeDetailService.sharePublicScheme(scheme)}
        />
      </View>

      <View style={styles.section}>
        <SectionHeading title={t('phase9.aboutScheme')} />
        <Card>
          <Text style={styles.body}>{scheme.description}</Text>
        </Card>
      </View>

      {scheme.benefit_summary ? (
        <View style={styles.section}>
          <SectionHeading title={t('phase9.benefitsTitle')} />
          <Card>
            <Text style={styles.body}>{scheme.benefit_summary}</Text>
          </Card>
        </View>
      ) : null}

      {scheme.eligibility_summary ? (
        <View style={styles.section}>
          <SectionHeading title={t('phase9.eligibilityTitle')} />
          <Card>
            <Text style={styles.body}>{scheme.eligibility_summary}</Text>
          </Card>
        </View>
      ) : null}

      <View style={styles.section}>
        <SectionHeading title={t('phase9.documentsTitle')} />
        <InfoBanner message={t('phase9.documentsNotice')} />
        <View style={styles.docList}>
          {scheme.documents.length === 0 ? (
            <EmptyState title={t('phase9.noDocumentsListed')} iconName="document-text-outline" />
          ) : (
            scheme.documents.map((doc) => (
              <Card key={doc.id}>
                <Checkbox
                  label={doc.document_name}
                  checked={preparedDocs.has(doc.id)}
                  onToggle={() => void toggleDoc(doc.id)}
                />
                {doc.description ? <Text style={styles.subText}>{doc.description}</Text> : null}
              </Card>
            ))
          )}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeading title={t('phase9.officialLinksTitle')} />
        {officialUrl ? (
          <PrimaryButton
            title={t('phase9.openOfficialPortal')}
            onPress={() => setPendingUrl(officialUrl)}
          />
        ) : (
          <InfoBanner message={t('phase9.noOfficialLink')} tone="warning" />
        )}
      </View>

      <ConfirmDialog
        visible={Boolean(pendingUrl)}
        title={t('phase9.openOfficialPortal')}
        message={`${t('phase9.externalLinkWarning')}\n\n${pendingUrl ?? ''}`}
        onCancel={() => setPendingUrl(null)}
        onConfirm={() => {
          const url = pendingUrl;
          setPendingUrl(null);
          if (url) void Linking.openURL(url);
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  metaText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  section: {
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  body: {
    ...typography.body,
    color: colors.textPrimary,
  },
  docList: {
    gap: spacing.sm,
  },
  subText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
});
