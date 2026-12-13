# Phase 13: Backup, Recovery & Operational Readiness – YojnaSetu

- **Database Backups:** Supabase Free Tier does not include automated daily backups or Point-in-Time Recovery (PITR). For production launch (Phase 14), upgrade to Supabase Pro or schedule `pg_dump` exports.
- **Migration Rollback:** All schema changes are version-controlled in `supabase/migrations/20261213000001` through `20261213000011`.
- **Credential Rotation:** Rotate `SUPABASE_SERVICE_ROLE_KEY` and `SUPABASE_DB_PASSWORD` via Supabase Dashboard -> Project Settings -> API/Database if ever compromised.
