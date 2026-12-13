import type {
  ConditionEvaluation,
  ConditionState,
  EligibilityEvaluationResult,
  EligibilityOutcome,
  EvaluationProfileContext,
  LeafCondition,
  MissingInformationItem,
  RuleGroup,
  RuleNode,
  VerificationRequirementItem,
} from './types.ts';

function isMissing(val: unknown): boolean {
  return val === undefined || val === null || val === '';
}

function evaluateLeaf(
  condition: LeafCondition,
  context: EvaluationProfileContext
): ConditionState {
  const source =
    condition.scope === 'HOUSEHOLD' ? context.household : context.individual;
  const raw = source[condition.field];

  if (condition.operator === 'EXISTS') {
    return isMissing(raw) ? 'FAIL' : 'PASS';
  }
  if (condition.operator === 'NOT_EXISTS') {
    return isMissing(raw) ? 'PASS' : 'FAIL';
  }

  if (isMissing(raw)) {
    return 'UNKNOWN';
  }

  let matched = false;
  const target = condition.value;

  switch (condition.operator) {
    case 'EQUALS':
      matched = raw === target;
      break;
    case 'NOT_EQUALS':
      matched = raw !== target;
      break;
    case 'GREATER_THAN':
      matched = typeof raw === 'number' && typeof target === 'number' && raw > target;
      break;
    case 'GREATER_THAN_OR_EQUAL':
      matched = typeof raw === 'number' && typeof target === 'number' && raw >= target;
      break;
    case 'LESS_THAN':
      matched = typeof raw === 'number' && typeof target === 'number' && raw < target;
      break;
    case 'LESS_THAN_OR_EQUAL':
      matched = typeof raw === 'number' && typeof target === 'number' && raw <= target;
      break;
    case 'BETWEEN':
      matched =
        typeof raw === 'number' &&
        Array.isArray(target) &&
        target.length === 2 &&
        typeof target[0] === 'number' &&
        typeof target[1] === 'number' &&
        raw >= target[0] &&
        raw <= target[1];
      break;
    case 'IN':
      matched = Array.isArray(target) && target.includes(raw);
      break;
    case 'NOT_IN':
      matched = Array.isArray(target) && !target.includes(raw);
      break;
    case 'CONTAINS':
      matched =
        (typeof raw === 'string' && typeof target === 'string' && raw.toLowerCase().includes(target.toLowerCase())) ||
        (Array.isArray(raw) && raw.includes(target));
      break;
    case 'IS_TRUE':
      matched = raw === true;
      break;
    case 'IS_FALSE':
      matched = raw === false;
      break;
    default:
      return 'UNKNOWN';
  }

  if (!matched) {
    return 'FAIL';
  }

  if (condition.requiresVerification) {
    return 'REQUIRES_VERIFICATION';
  }

  return 'PASS';
}

function evaluateNode(
  node: RuleNode,
  context: EvaluationProfileContext,
  conditions: ConditionEvaluation[],
  missing: MissingInformationItem[],
  verifications: VerificationRequirementItem[]
): ConditionState {
  if (node.type === 'CONDITION') {
    const state = evaluateLeaf(node, context);
    conditions.push({
      ruleId: node.id,
      field: node.field,
      scope: node.scope,
      status: state,
      explanation: node.explanation,
      verificationDocument: node.verificationDocument,
    });

    if (state === 'UNKNOWN') {
      missing.push({
        field: node.field,
        scope: node.scope,
        required: node.mandatory,
      });
    } else if (state === 'REQUIRES_VERIFICATION' && node.verificationDocument) {
      verifications.push({
        field: node.field,
        document: node.verificationDocument,
        scope: node.scope,
      });
    }

    return state;
  }

  return evaluateGroup(node, context, conditions, missing, verifications);
}

function evaluateGroup(
  group: RuleGroup,
  context: EvaluationProfileContext,
  conditions: ConditionEvaluation[],
  missing: MissingInformationItem[],
  verifications: VerificationRequirementItem[]
): ConditionState {
  if (group.children.length === 0) {
    return 'NOT_APPLICABLE';
  }

  const childStates = group.children.map((child) =>
    evaluateNode(child, context, conditions, missing, verifications)
  );

  if (group.operator === 'NOT') {
    const first = childStates[0];
    if (first === 'PASS') return 'FAIL';
    if (first === 'FAIL') return 'PASS';
    return first;
  }

  if (group.operator === 'AND') {
    if (childStates.includes('FAIL')) return 'FAIL';
    if (childStates.includes('UNKNOWN')) return 'UNKNOWN';
    if (childStates.includes('REQUIRES_VERIFICATION')) return 'REQUIRES_VERIFICATION';
    return 'PASS';
  }

  // OR
  if (childStates.includes('PASS')) return 'PASS';
  if (childStates.includes('REQUIRES_VERIFICATION')) return 'REQUIRES_VERIFICATION';
  if (childStates.includes('UNKNOWN')) return 'UNKNOWN';
  return 'FAIL';
}

export function evaluateRuleSet(params: {
  schemeId: string;
  familyMemberId: string;
  ruleSetVersion: number;
  rootNode: RuleNode | null | undefined;
  context: EvaluationProfileContext;
}): EligibilityEvaluationResult {
  const evaluatedAt = new Date().toISOString();
  const conditions: ConditionEvaluation[] = [];
  const missingInformation: MissingInformationItem[] = [];
  const verificationRequired: VerificationRequirementItem[] = [];

  if (!params.rootNode) {
    return {
      schemeId: params.schemeId,
      familyMemberId: params.familyMemberId,
      result: 'UNABLE_TO_DETERMINE',
      ruleSetVersion: params.ruleSetVersion,
      summary: 'No active eligibility rule set is available for this scheme.',
      conditions,
      missingInformation,
      verificationRequired,
      evaluatedAt,
    };
  }

  const finalState = evaluateNode(
    params.rootNode,
    params.context,
    conditions,
    missingInformation,
    verificationRequired
  );

  let result: EligibilityOutcome;
  let summary: string;

  switch (finalState) {
    case 'PASS':
      result = 'ELIGIBLE';
      summary = 'All stated eligibility conditions are satisfied based on your profile.';
      break;
    case 'FAIL':
      result = 'NOT_ELIGIBLE';
      summary = 'One or more mandatory eligibility conditions are not met.';
      break;
    case 'UNKNOWN':
    case 'REQUIRES_VERIFICATION':
      result = 'POTENTIALLY_ELIGIBLE';
      summary = 'You may qualify, but additional profile details or document verification are required.';
      break;
    default:
      result = 'UNABLE_TO_DETERMINE';
      summary = 'Unable to determine eligibility from the current rule configuration.';
  }

  return {
    schemeId: params.schemeId,
    familyMemberId: params.familyMemberId,
    result,
    ruleSetVersion: params.ruleSetVersion,
    summary,
    conditions,
    missingInformation,
    verificationRequired,
    evaluatedAt,
  };
}
