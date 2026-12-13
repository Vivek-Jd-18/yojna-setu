import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Card,
  EmptyState,
  InfoBanner,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SectionHeading,
  TextInput,
} from '../components';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../hooks/useLanguage';
import { RootStackParamList } from '../navigation/types';
import { SupportRequestItem, supportService } from '../services/supportService';
import { colors, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'HelpSupport'>;

export function HelpSupportScreen({ navigation }: Props) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [requests, setRequests] = useState<SupportRequestItem[]>([]);
  const [loading, setLoading] = useState(false);

  const loadRequests = useCallback(async () => {
    if (!user) return;
    const data = await supportService.listMyRequests(user.id);
    setRequests(data);
  }, [user]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const handleSubmit = async () => {
    if (!user || !subject.trim() || !description.trim()) return;
    setLoading(true);
    try {
      await supportService.createRequest({
        userId: user.id,
        category: 'application_guidance',
        subject,
        description,
      });
      setSubject('');
      setDescription('');
      await loadRequests();
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('phase10.helpSupportTitle')}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.section}>
        <InfoBanner message={t('phase10.supportDisclaimer')} />
      </View>

      <View style={styles.section}>
        <SectionHeading title={t('phase10.newRequestTitle')} />
        <TextInput
          label={t('phase10.subjectLabel')}
          placeholder={t('phase10.subjectLabel')}
          value={subject}
          onChangeText={setSubject}
        />
        <TextInput
          label={t('phase10.descriptionLabel')}
          placeholder={t('phase10.descriptionLabel')}
          value={description}
          onChangeText={setDescription}
          multiline
        />
        <PrimaryButton
          title={t('phase10.submitRequest')}
          onPress={() => void handleSubmit()}
          loading={loading}
        />
      </View>

      <View style={styles.section}>
        <SectionHeading title={t('phase10.myRequestsTitle')} />
        {requests.length === 0 ? (
          <EmptyState title={t('phase10.noRequests')} iconName="chatbubbles-outline" />
        ) : (
          <View style={styles.list}>
            {requests.map((req) => (
              <Card key={req.id}>
                <Text style={styles.reqTitle}>{req.subject}</Text>
                <Text style={styles.reqStatus}>Status: {req.status}</Text>
              </Card>
            ))}
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: spacing.lg,
  },
  list: {
    gap: spacing.sm,
  },
  reqTitle: {
    ...typography.cardHeading,
    color: colors.textPrimary,
  },
  reqStatus: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
});
