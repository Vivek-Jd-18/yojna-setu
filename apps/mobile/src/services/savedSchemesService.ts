import { getSupabaseClient, isSupabaseConfigured } from './supabase';

export interface SavedSchemeItem {
  id: string;
  scheme_id: string;
  created_at: string;
  schemes: {
    id: string;
    scheme_name: string;
    short_description: string | null;
    scheme_level: 'central' | 'state';
    status: string;
    benefit_summary: string | null;
  };
}

export const savedSchemesService = {
  async listSavedSchemes(userId: string): Promise<SavedSchemeItem[]> {
    if (!isSupabaseConfigured()) return [];
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('saved_schemes')
      .select('id, scheme_id, created_at, schemes(id, scheme_name, short_description, scheme_level, status, benefit_summary)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data ?? []) as unknown as SavedSchemeItem[];
  },

  async saveScheme(userId: string, schemeId: string): Promise<void> {
    const client = getSupabaseClient();
    const { error } = await client
      .from('saved_schemes')
      .upsert({ user_id: userId, scheme_id: schemeId }, { onConflict: 'user_id,scheme_id' });
    if (error) throw error;
  },

  async removeSavedScheme(userId: string, schemeId: string): Promise<void> {
    const client = getSupabaseClient();
    const { error } = await client
      .from('saved_schemes')
      .delete()
      .eq('user_id', userId)
      .eq('scheme_id', schemeId);
    if (error) throw error;
  },
};
