# Phase 5: Role-Based Access Control – YojnaSetu

Defined in `apps/admin/src/utils/permissions.ts` for all 6 roles (`super_admin`, `scheme_manager`, `reviewer`, `content_manager`, `support_agent`, `analyst`).
- Sidebar items are filtered by `hasFeatureAccess(role, feature)`.
- Server/database enforcement is handled by `is_active_admin()` and `SECURITY DEFINER` RPCs in `supabase/migrations/20261213000006_admin_dashboard_rpc.sql`.
