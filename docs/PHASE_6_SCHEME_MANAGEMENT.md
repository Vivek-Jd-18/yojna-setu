# Phase 6: Government Scheme Management System – YojnaSetu

## 1. Database & Workflow (`supabase/migrations/20261213000007_scheme_management_phase6.sql`)
- Extended `schemes` with `short_description`, `subcategory`, `scheme_type`, `benefits`, `application_method`, `application_steps`, `department_contact`, `version` (optimistic concurrency), and 9-stage lifecycle (`draft`, `submitted_for_review`, `under_review`, `changes_requested`, `approved`, `published`, `suspended`, `expired`, `archived`).
- Added `scheme_states`, `scheme_documents`, `scheme_versions`, and `scheme_reviews`.
- Tightened public `scheme_translations` RLS to `review_status = 'approved'` on non-expired `published` schemes.
- Added `SECURITY DEFINER` workflow RPCs: `submit_scheme_for_review`, `review_scheme` (prevents self-approval, requires comments), and `update_scheme_lifecycle_status`.

## 2. Admin UI Pages (`apps/admin/src/pages/`)
- `SchemesListPage.tsx` (server-side pagination, search, level/status filters)
- `SchemeFormPage.tsx` (draft creation, URL validation, submit for review)
- `SchemeDetailPage.tsx` (lifecycle actions, 8-language translation completion)
- `ReviewQueuePage.tsx` (approve / request changes with mandatory comments)
- `CategoriesPage.tsx` & `DepartmentsPage.tsx`

## 3. Known Limitations & Pending Verification
- `npm install`, `npm run typecheck`, and live Supabase workflow tests require network access and a linked Supabase project.
