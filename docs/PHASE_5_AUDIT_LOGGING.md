# Phase 5: Audit Logging – YojnaSetu

- **RPC:** `public.log_admin_event(p_action, p_target_table, p_target_id, p_metadata)` inserts immutable rows into `public.audit_logs`.
- **Phase 5 Events:** `admin_login` is logged upon successful admin sign-in.
- **Viewer:** `AuditLogsPage.tsx` displays recent `audit_logs` entries for authorized admins.
