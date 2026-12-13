# Security & Privacy Guidelines – YojnaSetu

## 1. Core Security Controls

- **Authentication:** Supabase Auth (JWT) for both citizens and admins.
- **Row Level Security (RLS):** Enabled on all PostgreSQL tables. Citizens can only access their own `users`, `family_members`, `bookmarks`, `eligibility_results`, `applications`, and `consultations` rows.
- **Credential Hygiene:** Never expose `SUPABASE_SERVICE_ROLE_KEY` in mobile or admin client bundles. Use only `ANON_KEY` on clients.
- **Admin RBAC & Audit Logging:** Admin actions (scheme approval, rule edits, user/family profile access) are gated by `admin_roles` and recorded in immutable `audit_logs`.

## 2. Privacy & Data Minimization

- **No Unnecessary Sensitive IDs:** Do not collect or store Aadhaar numbers, PAN, or bank account numbers.
- **Family & Minor Protection:** Family member profiles (especially children's data) are strictly isolated to the owning `user_id` and inaccessible to admins except under explicit, audited consultation support.
- **Consent & Account Deletion:** Record explicit `consent_accepted_at` during onboarding and provide self-service account deletion/data export.
- **Input Validation & Rate Limiting:** Validate all inputs via shared schemas and rely on Supabase Auth/Edge Function rate limiting.
