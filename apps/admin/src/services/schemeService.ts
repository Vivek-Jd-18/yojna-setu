import { getSupabaseClient } from './supabase';

export type SchemeWorkflowStatus =
  | 'draft'
  | 'submitted_for_review'
  | 'under_review'
  | 'changes_requested'
  | 'approved'
  | 'published'
  | 'suspended'
  | 'expired'
  | 'archived';

export interface SchemeListItem {
  id: string;
  scheme_code: string;
  scheme_name: string;
  scheme_level: 'central' | 'state';
  status: SchemeWorkflowStatus;
  version: number;
  updated_at: string;
  scheme_categories: { name: string } | null;
  departments: { name: string } | null;
}

export interface SchemeFilterParams {
  search?: string;
  level?: 'central' | 'state' | '';
  status?: SchemeWorkflowStatus | '';
  categoryId?: string;
  page?: number;
  pageSize?: number;
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const schemeService = {
  async listSchemes(params: SchemeFilterParams) {
    const client = getSupabaseClient();
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? 20;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let query = client
      .from('schemes')
      .select(
        'id, scheme_code, scheme_name, scheme_level, status, version, updated_at, scheme_categories(name), departments(name)',
        { count: 'exact' }
      )
      .order('updated_at', { ascending: false })
      .range(from, to);

    if (params.search?.trim()) {
      query = query.ilike('scheme_name', `%${params.search.trim()}%`);
    }
    if (params.level) {
      query = query.eq('scheme_level', params.level);
    }
    if (params.status) {
      query = query.eq('status', params.status);
    }
    if (params.categoryId) {
      query = query.eq('category_id', params.categoryId);
    }

    const { data, error, count } = await query;
    if (error) throw error;
    return {
      items: (data ?? []) as unknown as SchemeListItem[],
      totalCount: count ?? 0,
    };
  },

  async getSchemeById(id: string) {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('schemes')
      .select(
        '*, scheme_categories(id, name), departments(id, name), scheme_sources(*), scheme_translations(*), scheme_documents(*), scheme_reviews(*), scheme_versions(*)'
      )
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  },

  async createDraftScheme(payload: {
    scheme_code: string;
    scheme_name: string;
    slug: string;
    short_description: string;
    description: string;
    scheme_level: 'central' | 'state';
    category_id?: string | null;
    department_id?: string | null;
    applicable_state_id?: string | null;
    benefit_summary?: string | null;
    eligibility_summary?: string | null;
    official_application_url?: string | null;
    official_information_url?: string | null;
    created_by: string;
  }) {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('schemes')
      .insert({ ...payload, status: 'draft' })
      .select('id, version')
      .single();

    if (error) throw error;
    await client.rpc('log_admin_event', {
      p_action: 'scheme_created',
      p_target_table: 'schemes',
      p_target_id: data.id,
    });
    return data;
  },

  async submitForReview(schemeId: string, expectedVersion: number) {
    const client = getSupabaseClient();
    const { error } = await client.rpc('submit_scheme_for_review', {
      p_scheme_id: schemeId,
      p_expected_version: expectedVersion,
    });
    if (error) throw error;
  },

  async reviewScheme(
    schemeId: string,
    decision: 'approved' | 'changes_requested',
    comments: string
  ) {
    const client = getSupabaseClient();
    const { error } = await client.rpc('review_scheme', {
      p_scheme_id: schemeId,
      p_decision: decision,
      p_comments: comments,
    });
    if (error) throw error;
  },

  async updateLifecycleStatus(
    schemeId: string,
    newStatus: 'published' | 'suspended' | 'expired' | 'archived'
  ) {
    const client = getSupabaseClient();
    const { error } = await client.rpc('update_scheme_lifecycle_status', {
      p_scheme_id: schemeId,
      p_new_status: newStatus,
    });
    if (error) throw error;
  },

  async upsertTranslation(payload: {
    scheme_id: string;
    language_code: string;
    scheme_name: string;
    short_description: string;
    description: string;
    benefit_summary?: string;
    eligibility_explanation?: string;
    application_instructions?: string;
    review_status?: 'pending' | 'reviewed' | 'approved' | 'needs_revision';
  }) {
    const client = getSupabaseClient();
    const { error } = await client
      .from('scheme_translations')
      .upsert(payload, { onConflict: 'scheme_id,language_code' });
    if (error) throw error;
  },

  async listCategories() {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('scheme_categories')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) throw error;
    return data ?? [];
  },

  async listDepartments() {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('departments')
      .select('*, states(name)')
      .order('name', { ascending: true });
    if (error) throw error;
    return data ?? [];
  },

  async listStates() {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('states')
      .select('id, name, code')
      .eq('is_active', true)
      .order('name', { ascending: true });
    if (error) throw error;
    return data ?? [];
  },
};
