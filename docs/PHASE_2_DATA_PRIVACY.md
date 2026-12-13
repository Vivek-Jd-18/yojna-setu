# Phase 2: Data Privacy & DPDP Act 2023 Readiness – YojnaSetu

- **Data Minimization:** No Aadhaar, PAN, or bank account numbers are collected or stored.
- **Consent:** `profiles.consent_accepted_at` records explicit user consent timestamp.
- **Children's Data:** `family_members` rows are strictly isolated to the owning `user_id` via RLS.
- **Account Deletion:** `ON DELETE CASCADE` from `auth.users` -> `profiles` -> `user_preferences`, `family_members`, `saved_schemes`, `support_requests` ensures clean removal.
- **Legal Review:** Full Digital Personal Data Protection Act, 2023 compliance (grievance officer details, retention schedules, minor consent verification) requires formal legal review before production launch.
