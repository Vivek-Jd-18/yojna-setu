# Phase 2: Migration Guide – YojnaSetu

Migrations are ordered sequentially in `supabase/migrations/`:
1. `20261213000001_initial_schema.sql` — Tables, constraints, indexes, triggers.
2. `20261213000002_rls_policies.sql` — RLS enablement, `is_active_admin()`, and policies.
3. `20261213000003_storage_buckets.sql` — Storage buckets and object policies.
4. `20261213000004_seed_reference_data.sql` — 36 Indian States/UTs (ISO 3166-2:IN), 12 scheme categories, 6 admin roles.

Run `supabase db push` after linking your Supabase project.
