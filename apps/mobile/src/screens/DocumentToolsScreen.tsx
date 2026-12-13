import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Card,
  InfoBanner,
  OutlinedButton,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SuccessMessage,
} from '../components';
import { useLanguage } from '../hooks/useLanguage';
import { RootStackParamList } from '../navigation/types';
import {
  documentToolsService,
  ProcessedFileResult,
} from '../services/documentToolsService';
import { colors, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'DocumentTools'>;

export function DocumentToolsScreen({ navigation }: Props) {
  const { t } = useLanguage();
  const [selectedUri, setSelectedUri] = useState<string | null>(null);
  const [output, setOutput] = useState<ProcessedFileResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const pickImage = async () => {
    setErrorMsg(null);
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setErrorMsg('Media library permission is required to select an image.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });
    if (!res.canceled && res.assets[0]) {
      setSelectedUri(res.assets[0].uri);
      setOutput(null);
    }
  };

  const handleCompress = async () => {
    if (!selectedUri) return;
    const result = await documentToolsService.compressImage(selectedUri, 'balanced');
    setOutput(result);
  };

  const handleToPdf = async () => {
    if (!selectedUri) return;
    const result = await documentToolsService.imagesToPdf([selectedUri]);
    setOutput(result);
  };

  const handleCleanup = async () => {
    if (output?.uri) {
      await documentToolsService.cleanupTempFile(output.uri);
      setOutput(null);
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title={t('phase10.documentToolsTitle')}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.section}>
        <InfoBanner message={t('phase10.privacyNotice')} />
      </View>

      {errorMsg ? (
        <View style={styles.section}>
          <InfoBanner message={errorMsg} tone="warning" />
        </View>
      ) : null}

      <View style={styles.section}>
        <PrimaryButton title={t('phase10.selectImage')} onPress={() => void pickImage()} />
      </View>

      {selectedUri ? (
        <Card style={styles.card}>
          <PrimaryButton title={t('phase10.compressImage')} onPress={() => void handleCompress()} />
          <OutlinedButton title={t('phase10.imageToPdf')} onPress={() => void handleToPdf()} />
        </Card>
      ) : null}

      {output ? (
        <Card style={styles.card}>
          <SuccessMessage
            message={
              output.sizeBytes !== null
                ? `Processed (${Math.round(output.sizeBytes / 1024)} KB)`
                : 'Processed'
            }
          />
          <PrimaryButton
            title={t('phase10.shareResult')}
            onPress={() => void documentToolsService.shareFile(output.uri)}
          />
          <OutlinedButton title={t('phase10.clearTemp')} onPress={() => void handleCleanup()} />
        </Card>
      ) : null}

      <View style={styles.section}>
        <InfoBanner message={t('phase10.pdfCompressionUnsupported')} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: spacing.md,
  },
  card: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
});
