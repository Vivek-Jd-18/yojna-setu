import * as FileSystem from 'expo-file-system';
import * as ImageManipulator from 'expo-image-manipulator';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export type CompressionPreset = 'high' | 'balanced' | 'small';

const PRESET_QUALITY: Record<CompressionPreset, number> = {
  high: 0.85,
  balanced: 0.65,
  small: 0.45,
};

export interface ProcessedFileResult {
  uri: string;
  sizeBytes: number | null;
  width?: number;
  height?: number;
}

export const documentToolsService = {
  async getFileSize(uri: string): Promise<number | null> {
    try {
      const info = await FileSystem.getInfoAsync(uri);
      return info.exists && 'size' in info ? (info.size ?? null) : null;
    } catch {
      return null;
    }
  },

  async compressImage(
    uri: string,
    preset: CompressionPreset
  ): Promise<ProcessedFileResult> {
    const result = await ImageManipulator.manipulateAsync(uri, [], {
      compress: PRESET_QUALITY[preset],
      format: ImageManipulator.SaveFormat.JPEG,
    });
    const sizeBytes = await this.getFileSize(result.uri);
    return {
      uri: result.uri,
      sizeBytes,
      width: result.width,
      height: result.height,
    };
  },

  async resizeImage(
    uri: string,
    width: number,
    height?: number
  ): Promise<ProcessedFileResult> {
    const resizeAction = height ? { width, height } : { width };
    const result = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: resizeAction }],
      { compress: 0.85, format: ImageManipulator.SaveFormat.JPEG }
    );
    const sizeBytes = await this.getFileSize(result.uri);
    return {
      uri: result.uri,
      sizeBytes,
      width: result.width,
      height: result.height,
    };
  },

  async imagesToPdf(imageUris: string[]): Promise<ProcessedFileResult> {
    const imgTags = imageUris
      .map(
        (uri) =>
          `<div style="page-break-after: always; text-align: center; padding: 16px;">
            <img src="${uri}" style="max-width: 100%; max-height: 95vh; object-fit: contain;" />
          </div>`
      )
      .join('');

    const html = `<html><body style="margin:0;padding:0;">${imgTags}</body></html>`;
    const { uri } = await Print.printToFileAsync({ html });
    const sizeBytes = await this.getFileSize(uri);
    return { uri, sizeBytes };
  },

  async shareFile(uri: string): Promise<void> {
    const available = await Sharing.isAvailableAsync();
    if (!available) {
      throw new Error('Sharing is not available on this device.');
    }
    await Sharing.shareAsync(uri);
  },

  async cleanupTempFile(uri: string): Promise<void> {
    try {
      await FileSystem.deleteAsync(uri, { idempotent: true });
    } catch {
      // Non-fatal cleanup
    }
  },
};
