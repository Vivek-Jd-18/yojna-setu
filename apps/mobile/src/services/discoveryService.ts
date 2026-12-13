import { evaluateRuleSet } from '../../../../packages/shared/eligibility/evaluator';
import type {
  EligibilityEvaluationResult,
  EvaluationProfileContext,
  RuleNode,
} from '../../../../packages/shared/eligibility/types';
import { SupportedLanguageCode } from '../localization';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';

export interface PublicSchemeItem {
  id: string;
  scheme_code: string;
  scheme_name: string;
  short_description: string | null;
  description: string;
  scheme_level: 'central' | 'state';
  category_id: string | null;
  category_name: string | null;
  benefit_summary: string | null;
  last_verified_at: string | null;
  updated_at: string;
  status: string;
  active_rule_set?: {
    version: number;
    rule_tree: RuleNode | null;
  } | null;
}

export interface RankedSchemeResult {
  scheme: PublicSchemeItem;
  evaluation: EligibilityEvaluationResult;
}

const OUTCOME_PRIORITY: Record<string, number> = {
  ELIGIBLE: 1,
  POTENTIALLY_ELIGIBLE: 2,
  UNABLE_TO_DETERMINE: 3,
  NOT_ELIGIBLE: 4,
};

export const discoveryService = {
  async listCategories(): Promise<Array<{ id: string; name: string; slug: string; icon_name: string | null }>> {
    if (!isSupabaseConfigured()) return [];
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('scheme_categories')
      .select('id, name, slug, icon_name')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });
    if (error) throw error;
    return data ?? [];
  },

  async searchPublishedSchemes(params: {
    language: SupportedLanguageCode;
    search?: string;
    level?: 'central' | 'state' | '';
    categoryId?: string;
    sortBy?: 'recent' | 'alphabetical';
    page?: number;
    pageSize?: number;
  }): Promise<{ items: PublicSchemeItem[]; totalCount: number }> {
    if (!isSupabaseConfigured()) return { items: [], totalCount: 0 };
    const client = getSupabaseClient();
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? 15;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let query = client
      .from('schemes')
      .select(
        `
        id, scheme_code, scheme_name, short_description, description,
        scheme_level, category_id, benefit_summary, last_verified_at, updated_at, status,
        scheme_categories(name),
        scheme_translations(language_code, scheme_name, short_description, description, benefit_summary, review_status),
        eligibility_rule_sets(version, rule_tree, status)
      `,
        { count: 'exact' }
      )
      .eq('status', 'published')
      .range(from, to);

    if (params.search?.trim()) {
      query = query.ilike('scheme_name', `%${params.search.trim()}%`);
    }
    if (params.level) {
      query = query.eq('scheme_level', params.level);
    }
    if (params.categoryId) {
      query = query.eq('category_id', params.categoryId);
    }

    if (params.sortBy === 'alphabetical') {
      query = query.order('scheme_name', { ascending: true });
    } else {
      query = query.order('updated_at', { ascending: false });
    }

    const { data, error, count } = await query;
    if (error) throw error;

    const items: PublicSchemeItem[] = (data ?? []).map((row: Record<string, unknown>) => {
      const translations = (row.scheme_translations as Array<Record<string, unknown>>) ?? [];
      const approvedLang = translations.find(
        (tr) => tr.language_code === params.language && tr.review_status === 'approved'
      );
      const ruleSets = (row.eligibility_rule_sets as Array<Record<string, unknown>>) ?? [];
      const activeRuleSet = ruleSets.find((rs) => rs.status === 'active');
      const cat = row.scheme_categories as { name?: string } | null;

      return {
        id: String(row.id),
        scheme_code: String(row.scheme_code),
        scheme_name: String(approvedLang?.scheme_name ?? row.scheme_name),
        short_description: (approvedLang?.short_description ?? row.short_description) as string | null,
        description: String(approvedLang?.description ?? row.description),
        scheme_level: row.scheme_level as 'central' | 'state',
        category_id: row.category_id as string | null,
        category_name: cat?.name ?? null,
        benefit_summary: (approvedLang?.benefit_summary ?? row.benefit_summary) as string | null,
        last_verified_at: row.last_verified_at as string | null,
        updated_at: String(row.updated_at),
        status: String(row.status),
        active_rule_set: activeRuleSet
          ? {
              version: Number(activeRuleSet.version ?? 1),
              rule_tree: (activeRuleSet.rule_tree as RuleNode | null) ?? null,
            }
          : null,
      };
    });

    return { items, totalCount: count ?? 0 };
  },

  rankSchemesForProfile(params: {
    schemes: PublicSchemeItem[];
    familyMemberId: string;
    context: EvaluationProfileContext;
  }): RankedSchemeResult[] {
    const evaluated = params.schemes.map((scheme) => {
      const evaluation = evaluateRuleSet({
        schemeId: scheme.id,
        familyMemberId: params.familyMemberId,
        ruleSetVersion: scheme.active_rule_set?.version ?? 0,
        rootNode: scheme.active_rule_set?.rule_tree ?? null,
        context: params.context,
      });
      return { scheme, evaluation };
    });

    return evaluated.sort(
      (a, b) =>
        (OUTCOME_PRIORITY[a.evaluation.result] ?? 9) -
        (OUTCOME_PRIORITY[b.evaluation.result] ?? 9)
    );
  },
};
