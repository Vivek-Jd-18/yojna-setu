import { evaluateRuleSet } from '../../../../packages/shared/eligibility/evaluator';
import type {
  EligibilityEvaluationResult,
  EvaluationProfileContext,
  RuleNode,
} from '../../../../packages/shared/eligibility/types';
import { getSupabaseClient } from './supabase';

export const eligibilityService = {
  async evaluateFamilyMemberForScheme(params: {
    userId: string;
    familyMemberId: string;
    schemeId: string;
    context: EvaluationProfileContext;
  }): Promise<EligibilityEvaluationResult> {
    const client = getSupabaseClient();
    const { data: ruleSet, error } = await client
      .from('eligibility_rule_sets')
      .select('version, rule_tree')
      .eq('scheme_id', params.schemeId)
      .eq('status', 'active')
      .maybeSingle();

    if (error) throw error;

    const result = evaluateRuleSet({
      schemeId: params.schemeId,
      familyMemberId: params.familyMemberId,
      ruleSetVersion: ruleSet?.version ?? 0,
      rootNode: (ruleSet?.rule_tree as RuleNode | null) ?? null,
      context: params.context,
    });

    await client.from('eligibility_evaluations').insert({
      user_id: params.userId,
      family_member_id: params.familyMemberId,
      scheme_id: params.schemeId,
      rule_set_version: result.ruleSetVersion,
      outcome: result.result,
      missing_fields: result.missingInformation,
      condition_results: result.conditions,
      summary: result.summary,
    });

    return result;
  },
};
