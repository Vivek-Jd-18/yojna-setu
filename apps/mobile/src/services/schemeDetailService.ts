import { Share } from 'react-native';
import { SupportedLanguageCode } from '../localization';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';

export interface SchemeDocumentItem {
  id: string;
  document_name: string;
  description: string | null;
  is_mandatory: boolean;
  instructions: string | null;
}

export interface SchemeSourceItem {
  id: string;
  source_name: string;
  source_url: string;
  source_type: string;
  last_checked_at: string | null;
}

export interface SchemeDetailData {
  id: string;
  scheme_name: string;
  short_description: string | null;
  description: string;
  scheme_level: 'central' | 'state';
  category_name: string | null;
  benefit_summary: string | null;
  eligibility_summary: string | null;
  official_application_url: string | null;
  official_information_url: string | null;
  application_steps: string[];
  last_verified_at: string | null;
  effective_until: string | null;
  documents: SchemeDocumentItem[];
  sources: SchemeSourceItem[];
}

export const schemeDetailService = {
  async getPublishedSchemeDetail(
    schemeId: string,
    language: SupportedLanguageCode
  ): Promise<SchemeDetailData | null> {
    if (!isSupabaseConfigured()) return null;
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('schemes')
      .select(
        `
        id, scheme_name, short_description, description, scheme_level,
        benefit_summary, eligibility_summary, official_application_url,
        official_information_url, application_steps, last_verified_at, effective_until,
        scheme_categories(name),
        scheme_translations(language_code, scheme_name, short_description, description, benefit_summary, eligibility_explanation, application_instructions, review_status),
        scheme_documents(id, document_name, description, is_mandatory, instructions),
        scheme_sources(id, source_name, source_url, source_type, last_checked_at)
      `
      )
      .eq('id', schemeId)
      .eq('status', 'published')
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    const row = data as Record<string, unknown>;
    const translations = (row.scheme_translations as Array<Record<string, unknown>>) ?? [];
    const approved = translations.find(
      (tr) => tr.language_code === language && tr.review_status === 'approved'
    );
    const cat = row.scheme_categories as { name?: string } | null;

    return {
      id: String(row.id),
      scheme_name: String(approved?.scheme_name ?? row.scheme_name),
      short_description: (approved?.short_description ?? row.short_description) as string | null,
      description: String(approved?.description ?? row.description),
      scheme_level: row.scheme_level as 'central' | 'state',
      category_name: cat?.name ?? null,
      benefit_summary: (approved?.benefit_summary ?? row.benefit_summary) as string | null,
      eligibility_summary: (approved?.eligibility_explanation ?? row.eligibility_summary) as string | null,
      official_application_url: row.official_application_url as string | null,
      official_information_url: row.official_information_url as string | null,
      application_steps: Array.isArray(row.application_steps)
        ? (row.application_steps as string[])
        : [],
      last_verified_at: row.last_verified_at as string | null,
      effective_until: row.effective_until as string | null,
      documents: (row.scheme_documents as SchemeDocumentItem[]) ?? [],
      sources: (row.scheme_sources as SchemeSourceItem[]) ?? [],
    };
  },

  async toggleDocumentPrepared(params: {
    userId: string;
    schemeId: string;
    documentId: string;
    isPrepared: boolean;
  }): Promise<void> {
    if (!isSupabaseConfigured()) return;
    const client = getSupabaseClient();
    const { error } = await client.from('user_document_progress').upsert(
      {
        user_id: params.userId,
        family_member_id: null,
        scheme_id: params.schemeId,
        document_id: params.documentId,
        is_prepared: params.isPrepared,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,family_member_id,scheme_id,document_id' }
    );
    if (error) throw error;
  },

  async sharePublicScheme(scheme: Pick<SchemeDetailData, 'scheme_name' | 'short_description' | 'official_information_url'>): Promise<void> {
    const parts = [scheme.scheme_name];
    if (scheme.short_description) parts.push(scheme.short_description);
    if (scheme.official_information_url) parts.push(scheme.official_information_url);
    parts.push('Shared via YojnaSetu');
    await Share.share({ message: parts.join('\n\n') });
  },
};
