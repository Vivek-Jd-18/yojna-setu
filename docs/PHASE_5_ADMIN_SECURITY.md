# Phase 5: Admin Security – YojnaSetu

- Only `VITE_SUPABASE_ANON_KEY` is used in the browser; `SERVICE_ROLE_KEY` is never exposed.
- Frontend role checks are purely for UX; all data access and RPCs (`get_admin_dashboard_metrics`, `log_admin_event`) verify `is_active_admin()` on PostgreSQL.
- Ordinary admins cannot self-promote or edit `audit_logs`.
