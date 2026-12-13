# Phase 2: Database Schema – YojnaSetu

All tables use UUID primary keys (`gen_random_uuid()`), `TIMESTAMPTZ` timestamps, and strict `CHECK` / `UNIQUE` / `FOREIGN KEY` constraints in `supabase/migrations/20261213000001_initial_schema.sql`.

- **Geographic:** `states` (36 Indian States/UTs), `districts` (linked to `states`; schema ready for authoritative LGD import).
- **Users:** `profiles` (linked to `auth.users`), `user_preferences`.
- **Family:** `family_members` (nullable eligibility fields, JSONB `eligibility_attributes`).
- **Schemes:** `scheme_categories`, `departments`, `schemes` (7-stage lifecycle: `draft` -> `under_review` -> `approved` -> `published` / `suspended` / `expired` / `archived`), `scheme_translations` (8 languages + `review_status`), `scheme_sources`.
- **Eligibility Foundation:** `eligibility_rule_sets`, `eligibility_rules` (supports `AND`/`OR`/`NOT`, `parent_rule_id` nesting, numeric ranges, exclusions, and missing-field/document checks).
- **Activity & Support:** `saved_schemes`, `support_requests`, `support_request_messages`.
- **Admin:** `admin_roles`, `admin_users`, `audit_logs`.
