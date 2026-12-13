import React, { useState } from 'react';
import { evaluateRuleSet } from '../../../../packages/shared/eligibility/evaluator';
import type {
  EligibilityEvaluationResult,
  LeafCondition,
  LogicalOperator,
  RuleGroup,
  RuleOperator,
  RuleScope,
} from '../../../../packages/shared/eligibility/types';

const OPERATORS: readonly RuleOperator[] = [
  'EQUALS',
  'NOT_EQUALS',
  'GREATER_THAN',
  'GREATER_THAN_OR_EQUAL',
  'LESS_THAN',
  'LESS_THAN_OR_EQUAL',
  'BETWEEN',
  'IN',
  'IS_TRUE',
  'IS_FALSE',
];

export function EligibilityRulesPage() {
  const [groupOp, setGroupOp] = useState<LogicalOperator>('AND');
  const [conditions, setConditions] = useState<LeafCondition[]>([
    {
      type: 'CONDITION',
      id: 'c1',
      field: 'age',
      operator: 'GREATER_THAN_OR_EQUAL',
      value: 18,
      scope: 'INDIVIDUAL',
      mandatory: true,
      explanation: 'Applicant must be at least 18 years old.',
    },
  ]);

  const [testAge, setTestAge] = useState('24');
  const [testState, setTestState] = useState('Gujarat');
  const [testIncome, setTestIncome] = useState('180000');
  const [testResult, setTestResult] = useState<EligibilityEvaluationResult | null>(null);

  const addCondition = () => {
    setConditions((prev) => [
      ...prev,
      {
        type: 'CONDITION',
        id: `c${prev.length + 1}`,
        field: 'state',
        operator: 'EQUALS',
        value: 'Gujarat',
        scope: 'INDIVIDUAL',
        mandatory: true,
        explanation: 'State must match.',
      },
    ]);
  };

  const removeCondition = (id: string) => {
    setConditions((prev) => prev.filter((c) => c.id !== id));
  };

  const runSyntheticTest = () => {
    const rootNode: RuleGroup = {
      type: 'GROUP',
      id: 'root',
      operator: groupOp,
      children: conditions,
    };

    const res = evaluateRuleSet({
      schemeId: 'synthetic-preview',
      familyMemberId: 'synthetic-member',
      ruleSetVersion: 1,
      rootNode,
      context: {
        individual: {
          age: testAge ? Number(testAge) : undefined,
          state: testState || undefined,
        },
        household: {
          household_income: testIncome ? Number(testIncome) : undefined,
        },
      },
    });
    setTestResult(res);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 920 }}>
      <div>
        <h1 style={{ fontSize: 24, marginBottom: 4 }}>Eligibility Rule Builder & Tester</h1>
        <p style={{ fontSize: 14, color: '#475569' }}>
          Build deterministic AND/OR/NOT rule groups and test them against synthetic profiles.
        </p>
      </div>

      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <label style={{ fontSize: 14, fontWeight: 600 }}>
            Root Logical Operator:{' '}
            <select value={groupOp} onChange={(e) => setGroupOp(e.target.value as LogicalOperator)} style={{ padding: 6, borderRadius: 6, border: '1px solid #cbd5e1' }}>
              <option value="AND">AND</option>
              <option value="OR">OR</option>
              <option value="NOT">NOT</option>
            </select>
          </label>
          <button onClick={addCondition} style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', fontWeight: 600 }}>
            + Add Condition
          </button>
        </div>

        {conditions.map((cond, idx) => (
          <div key={cond.id} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', padding: 12, background: '#f8fafc', borderRadius: 8 }}>
            <select
              value={cond.scope}
              onChange={(e) => {
                const next = [...conditions];
                next[idx] = { ...cond, scope: e.target.value as RuleScope };
                setConditions(next);
              }}
              style={{ padding: 6, borderRadius: 6, border: '1px solid #cbd5e1' }}
            >
              <option value="INDIVIDUAL">INDIVIDUAL</option>
              <option value="HOUSEHOLD">HOUSEHOLD</option>
            </select>
            <input
              value={cond.field}
              onChange={(e) => {
                const next = [...conditions];
                next[idx] = { ...cond, field: e.target.value };
                setConditions(next);
              }}
              placeholder="field"
              style={{ padding: 6, borderRadius: 6, border: '1px solid #cbd5e1', width: 140 }}
            />
            <select
              value={cond.operator}
              onChange={(e) => {
                const next = [...conditions];
                next[idx] = { ...cond, operator: e.target.value as RuleOperator };
                setConditions(next);
              }}
              style={{ padding: 6, borderRadius: 6, border: '1px solid #cbd5e1' }}
            >
              {OPERATORS.map((op) => (
                <option key={op} value={op}>{op}</option>
              ))}
            </select>
            <input
              value={String(cond.value ?? '')}
              onChange={(e) => {
                const raw = e.target.value;
                const parsed = raw !== '' && !Number.isNaN(Number(raw)) ? Number(raw) : raw;
                const next = [...conditions];
                next[idx] = { ...cond, value: parsed };
                setConditions(next);
              }}
              placeholder="value"
              style={{ padding: 6, borderRadius: 6, border: '1px solid #cbd5e1', width: 120 }}
            />
            <button onClick={() => removeCondition(cond.id)} style={{ padding: '6px 10px', borderRadius: 6, border: 'none', background: '#fee2e2', color: '#b91c1c' }}>
              Remove
            </button>
          </div>
        ))}
      </div>

      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ fontSize: 16 }}>Synthetic Profile Tester</h2>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <input value={testAge} onChange={(e) => setTestAge(e.target.value)} placeholder="Age" style={{ padding: 8, borderRadius: 6, border: '1px solid #cbd5e1', width: 100 }} />
          <input value={testState} onChange={(e) => setTestState(e.target.value)} placeholder="State" style={{ padding: 8, borderRadius: 6, border: '1px solid #cbd5e1', width: 160 }} />
          <input value={testIncome} onChange={(e) => setTestIncome(e.target.value)} placeholder="Household Income" style={{ padding: 8, borderRadius: 6, border: '1px solid #cbd5e1', width: 160 }} />
          <button onClick={runSyntheticTest} style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: '#15803d', color: '#fff', fontWeight: 600 }}>
            Run Test
          </button>
        </div>

        {testResult && (
          <div style={{ marginTop: 8, padding: 14, borderRadius: 8, background: '#f1f5f9', fontSize: 14 }}>
            <div><strong>Outcome:</strong> {testResult.result}</div>
            <div><strong>Summary:</strong> {testResult.summary}</div>
            <div style={{ marginTop: 6 }}>
              <strong>Conditions:</strong>
              <ul style={{ paddingLeft: 20, marginTop: 4 }}>
                {testResult.conditions.map((c) => (
                  <li key={c.ruleId}>{c.field} ({c.scope}): <strong>{c.status}</strong> — {c.explanation}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
