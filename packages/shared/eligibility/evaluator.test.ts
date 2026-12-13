import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateRuleSet } from './evaluator.ts';
import type { RuleGroup } from './types.ts';

const sampleRuleTree: RuleGroup = {
  type: 'GROUP',
  id: 'root',
  operator: 'AND',
  children: [
    {
      type: 'CONDITION',
      id: 'c1',
      field: 'age',
      operator: 'BETWEEN',
      value: [18, 60],
      scope: 'INDIVIDUAL',
      mandatory: true,
      explanation: 'Applicant age must be between 18 and 60.',
    },
    {
      type: 'CONDITION',
      id: 'c2',
      field: 'state',
      operator: 'EQUALS',
      value: 'Gujarat',
      scope: 'INDIVIDUAL',
      mandatory: true,
      explanation: 'Applicant must reside in Gujarat.',
    },
    {
      type: 'CONDITION',
      id: 'c3',
      field: 'household_income',
      operator: 'LESS_THAN_OR_EQUAL',
      value: 250000,
      scope: 'HOUSEHOLD',
      mandatory: true,
      explanation: 'Annual household income must be <= 250000.',
      requiresVerification: true,
      verificationDocument: 'Income Certificate',
    },
  ],
};

test('returns POTENTIALLY_ELIGIBLE when all conditions match but require verification', () => {
  const res = evaluateRuleSet({
    schemeId: 's1',
    familyMemberId: 'm1',
    ruleSetVersion: 1,
    rootNode: sampleRuleTree,
    context: {
      individual: { age: 30, state: 'Gujarat' },
      household: { household_income: 180000 },
    },
  });
  assert.equal(res.result, 'POTENTIALLY_ELIGIBLE');
  assert.equal(res.verificationRequired.length, 1);
  assert.equal(res.verificationRequired[0].document, 'Income Certificate');
});

test('returns NOT_ELIGIBLE when mandatory condition fails', () => {
  const res = evaluateRuleSet({
    schemeId: 's1',
    familyMemberId: 'm1',
    ruleSetVersion: 1,
    rootNode: sampleRuleTree,
    context: {
      individual: { age: 15, state: 'Gujarat' },
      household: { household_income: 180000 },
    },
  });
  assert.equal(res.result, 'NOT_ELIGIBLE');
});

test('returns POTENTIALLY_ELIGIBLE with missingInformation when field is missing', () => {
  const res = evaluateRuleSet({
    schemeId: 's1',
    familyMemberId: 'm1',
    ruleSetVersion: 1,
    rootNode: sampleRuleTree,
    context: {
      individual: { age: 25, state: 'Gujarat' },
      household: {},
    },
  });
  assert.equal(res.result, 'POTENTIALLY_ELIGIBLE');
  assert.equal(res.missingInformation.length, 1);
  assert.equal(res.missingInformation[0].field, 'household_income');
});

test('returns ELIGIBLE when all conditions pass without verification', () => {
  const simpleTree: RuleGroup = {
    type: 'GROUP',
    id: 'root',
    operator: 'OR',
    children: [
      {
        type: 'CONDITION',
        id: 'c1',
        field: 'is_student',
        operator: 'IS_TRUE',
        scope: 'INDIVIDUAL',
        mandatory: true,
        explanation: 'Must be a student.',
      },
      {
        type: 'CONDITION',
        id: 'c2',
        field: 'occupation',
        operator: 'IN',
        value: ['Farmer', 'Artisan'],
        scope: 'INDIVIDUAL',
        mandatory: true,
        explanation: 'Must be Farmer or Artisan.',
      },
    ],
  };

  const res = evaluateRuleSet({
    schemeId: 's2',
    familyMemberId: 'm2',
    ruleSetVersion: 2,
    rootNode: simpleTree,
    context: {
      individual: { is_student: false, occupation: 'Farmer' },
      household: {},
    },
  });
  assert.equal(res.result, 'ELIGIBLE');
});

test('returns UNABLE_TO_DETERMINE when rootNode is missing', () => {
  const res = evaluateRuleSet({
    schemeId: 's3',
    familyMemberId: 'm1',
    ruleSetVersion: 1,
    rootNode: null,
    context: { individual: {}, household: {} },
  });
  assert.equal(res.result, 'UNABLE_TO_DETERMINE');
});
