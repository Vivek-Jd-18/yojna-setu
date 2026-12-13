# Phase 5: Admin Authentication – YojnaSetu

- **Email/Password:** Uses Supabase Auth (`signInWithPassword`) via `AdminAuthContext.tsx`.
- **Server-Backed Verification:** After Supabase Auth succeeds, `fetchCurrentAdmin()` queries `public.admin_users` where `id = auth.uid()` and `is_active = true`. Ordinary mobile users are routed to `UnauthorizedPage`.
- **Session Persistence:** Managed by Supabase Auth; `signOut()` clears the session and redirects to `/login`.
