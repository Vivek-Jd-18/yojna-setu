# Phase 7: Rule-Based Scheme Eligibility Engine – YojnaSetu

## 1. Architecture (`packages/shared/eligibility/`)
- **Deterministic Evaluator (`evaluator.ts`):** Evaluates recursive `RuleGroup` (`AND`/`OR`/`NOT`) and `LeafCondition` nodes against `INDIVIDUAL` and `HOUSEHOLD` scopes without `eval()` or AI.
- **14 Operators (`types.ts`):** `EQUALS`, `NOT_EQUALS`, `GREATER_THAN`, `GREATER_THAN_OR_EQUAL`, `LESS_THAN`, `LESS_THAN_OR_EQUAL`, `BETWEEN`, `IN`, `NOT_IN`, `EXISTS`, `NOT_EXISTS`, `CONTAINS`, `IS_TRUE`, `IS_FALSE`.
- **4 Outcomes:** `ELIGIBLE`, `POTENTIALLY_ELIGIBLE`, `NOT_ELIGIBLE`, `UNABLE_TO_DETERMINE`. Missing fields return `UNKNOWN` (never `FAIL`).

## 2. Database & Security (`supabase/migrations/20261213000008_eligibility_engine_phase7.sql`)
- Extended `eligibility_rule_sets` with `rule_tree (jsonb)`, `source_reference`, `last_verified_at`, and `approve_and_activate_rule_set()` RPC.
- Added `eligibility_evaluations` with owner-only RLS (`auth.uid() = user_id`).

## 3. Automated Tests (`packages/shared/eligibility/evaluator.test.ts`)
- Executed `node --test packages/shared/eligibility/evaluator.test.ts`: **5/5 tests passed**.
