# Phase 2: Row Level Security (RLS) – YojnaSetu

RLS is enabled on all 18 tables in `supabase/migrations/20261213000002_rls_policies.sql`:

- **Owner-Only Isolation (`auth.uid() = user_id`):** `profiles`, `user_preferences`, `family_members`, `saved_schemes`, `support_requests`, `support_request_messages`.
- **Public Read-Only Reference:** `states`, `districts`, `scheme_categories`, `departments`.
- **Published Schemes Only:** `schemes`, `scheme_translations`, `scheme_sources`, `eligibility_rule_sets`, `eligibility_rules` are readable by the public only when `schemes.status = 'published'`. Draft/unpublished schemes are hidden.
- **Admin Foundation:** `is_active_admin()` (`SECURITY DEFINER`) checks `admin_users` where `is_active = true`. Ordinary users cannot read `admin_roles`, `admin_users`, or `audit_logs`, and cannot self-assign admin roles.
