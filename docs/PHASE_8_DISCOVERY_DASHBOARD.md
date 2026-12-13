# Phase 8: Scheme Discovery & Personalized Dashboard – YojnaSetu

## 1. Discovery & Ranking (`apps/mobile/src/services/discoveryService.ts`)
- Queries only `published` schemes with approved translations (`review_status = 'approved'`) in the user's selected language (with base fallback).
- Server-side pagination (`range`), search (`ilike`), level filter (`central`/`state`), category filter, and sorting (`recent`/`alphabetical`).
- Batch-evaluates schemes against the selected profile (Account Holder or Family Member) using `evaluateRuleSet` from `packages/shared/eligibility/evaluator.ts` and ranks deterministically: `ELIGIBLE` -> `POTENTIALLY_ELIGIBLE` -> `UNABLE_TO_DETERMINE` -> `NOT_ELIGIBLE`.

## 2. Saved Schemes (`apps/mobile/src/services/savedSchemesService.ts`)
- Owner-only `saved_schemes` CRUD enforced by Supabase RLS.
- `SavedSchemesScreen.tsx` displays an explicit warning banner if a saved scheme is no longer `published`.

## 3. UI & Localization
- `SchemeCard.tsx` displays accessible eligibility badges (icon + localized text, never color alone).
- `SchemeDiscoveryScreen.tsx` and `SavedSchemesScreen.tsx` wired into `RootNavigator.tsx`.
- All 8 language JSON bundles updated with `phase8` keys.
