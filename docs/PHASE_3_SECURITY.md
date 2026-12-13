# Phase 3: Security – YojnaSetu

- No passwords, OTPs, or access tokens are logged or stored in custom tables.
- Only `EXPO_PUBLIC_SUPABASE_ANON_KEY` is used in the mobile client; `SERVICE_ROLE_KEY` is never exposed.
- Forgot password returns a neutral confirmation message regardless of whether an email exists (prevents account enumeration).
- `ensureProfile()` uses `auth.uid()` from the verified Supabase session and upserts idempotently.
