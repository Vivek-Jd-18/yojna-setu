# Phase 2: Database & RLS Test Report – YojnaSetu

## 1. Environment Status
- `supabase` CLI is not installed in this environment, and no live Supabase project is linked yet.
- All 4 SQL migrations, `supabase/config.toml`, TypeScript database types, and client helpers were created and reviewed.

## 2. Tests Pending Live Supabase Project Connection
Once `supabase link` and `supabase db push` are executed:
1. Verify all 4 migrations apply cleanly without SQL errors.
2. Test `profiles`, `family_members`, `saved_schemes`, and `support_requests` RLS isolation across two distinct `auth.users` identities.
3. Verify anonymous/citizen users can read `schemes` where `status = 'published'` and cannot read `draft` or `under_review` schemes.
4. Verify ordinary users cannot insert/update `schemes`, `admin_roles`, or `admin_users`.
5. Verify `user-documents` and `profile-images` storage buckets enforce `<user_id>/*` path isolation.
