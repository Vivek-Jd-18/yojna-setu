export type RuleOperator =
  | 'EQUALS'
  | 'NOT_EQUALS'
  | 'GREATER_THAN'
  | 'GREATER_THAN_OR_EQUAL'
  | 'LESS_THAN'
  | 'LESS_THAN_OR_EQUAL'
  | 'BETWEEN'
  | 'IN'
  | 'NOT_IN'
  | 'EXISTS'
  | 'NOT_EXISTS'
  | 'CONTAINS'
  | 'IS_TRUE'
  | 'IS_FALSE';

export type LogicalOperator = 'AND' | 'OR' | 'NOT';

export type RuleScope = 'INDIVIDUAL' | 'HOUSEHOLD';

export type ConditionState =
  | 'PASS'
  | 'FAIL'
  | 'UNKNOWN'
  | 'REQUIRES_VERIFICATION'
  | 'NOT_APPLICABLE';

export type EligibilityOutcome =
  | 'ELIGIBLE'
  | 'POTENTIALLY_ELIGIBLE'
  | 'NOT_ELIGIBLE'
  | 'UNABLE_TO_DETERMINE';

export interface LeafCondition {
  type: 'CONDITION';
  id: string;
  field: string;
  operator: RuleOperator;
  value?: unknown;
  scope: RuleScope;
  mandatory: boolean;
  explanation: string;
  requiresVerification?: boolean;
  verificationDocument?: string;
}

export interface RuleGroup {
  type: 'GROUP';
  id: string;
  operator: LogicalOperator;
  children: RuleNode[];
}

export type RuleNode = LeafCondition | RuleGroup;

export interface EvaluationProfileContext {
  individual: Record<string, unknown>;
  household: Record<string, unknown>;
}

export interface ConditionEvaluation {
  ruleId: string;
  field: string;
  scope: RuleScope;
  status: ConditionState;
  explanation: string;
  verificationDocument?: string;
}

export interface MissingInformationItem {
  field: string;
  scope: RuleScope;
  required: boolean;
}

export interface VerificationRequirementItem {
  field: string;
  document: string;
  scope: RuleScope;
}

export interface EligibilityEvaluationResult {
  schemeId: string;
  familyMemberId: string;
  result: EligibilityOutcome;
  ruleSetVersion: number;
  summary: string;
  conditions: ConditionEvaluation[];
  missingInformation: MissingInformationItem[];
  verificationRequired: VerificationRequirementItem[];
  evaluatedAt: string;
}
