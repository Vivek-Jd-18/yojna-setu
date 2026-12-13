# Phase 15: Post-Launch Operations, Scheme Expansion & Continuous Improvement – YojnaSetu

## 1. State-by-State Scheme Expansion Plan
Prioritized rollout using verified official portals and the admin review workflow:
1. Central Government & Gujarat
2. Rajasthan
3. Maharashtra
4. Madhya Pradesh
5. Uttar Pradesh
6. Remaining Indian States & Union Territories

## 2. Verification & Expiry Monitoring
- `get_scheme_coverage_analytics()` flags published schemes where `last_verified_at` is null or older than 90 days.
- All updates must pass through `review_scheme()` before republication.

## 3. User Feedback System (`user_feedback`)
- Citizens can report broken links, incorrect translations, missing schemes, or eligibility explanation issues.
- Owner-only RLS for citizens; `is_active_admin()` access for reviewers/support staff.

## 4. Release Management & Long-Term Roadmap
- **Release Process:** Release branch -> CI (`evaluator.test.ts`, `localization.test.ts`, `typecheck`, `build`) -> staging verification -> production deploy.
- **Future Enhancements:** District-level scheme discovery, additional Indian languages, and authorized government portal integrations (subject to official partnerships and privacy review).
