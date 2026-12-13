# Database Design – YojnaSetu

## 1. Design Principles

- **Normalized Relational Schema:** PostgreSQL with strict foreign keys, `NOT NULL` constraints, and check constraints.
- **Row Level Security (RLS) Everywhere:** Every table has RLS enabled by default.
- **Data Minimization:** Avoid storing Aadhaar numbers, bank account numbers, or raw identity documents.
- **Multilingual Separation:** Core scheme metadata is stored in `schemes`; localized text lives in `scheme_translations`.

## 2. Core Tables & Relationships

### Citizen & Household Domain
- `users`: `id (uuid, PK, references auth.users)`, `full_name`, `preferred_language`, `state`, `district`, `date_of_birth`, `gender`, `category`, `annual_income`, `occupation`, `education_level`, `is_disabled`, `consent_accepted_at`, `created_at`, `updated_at`.
- `family_members`: `id (uuid, PK)`, `user_id (FK -> users.id)`, `relationship`, `full_name`, `date_of_birth`, `gender`, `category`, `occupation`, `education_level`, `is_disabled`, `created_at`.

### Scheme & Eligibility Domain
- `scheme_categories`: `id (uuid, PK)`, `slug`, `icon_name`, `sort_order`.
- `schemes`: `id (uuid, PK)`, `slug`, `government_level (central | state)`, `applicable_states (text[])`, `department`, `category_id (FK -> scheme_categories.id)`, `status (draft | pending_review | published | archived)`, `official_url`, `verification_date`, `created_by (FK -> admin_users.id)`, `created_at`, `updated_at`.
- `scheme_versions`: `id (uuid, PK)`, `scheme_id (FK -> schemes.id)`, `version_number`, `change_summary`, `created_by`, `created_at`.
- `scheme_translations`: `id (uuid, PK)`, `scheme_id (FK -> schemes.id)`, `language_code (en|hi|gu|mr|bn|ta|te|kn)`, `title`, `short_description`, `benefits_summary`, `application_process`, `exclusions_summary`, `UNIQUE(scheme_id, language_code)`.
- `scheme_eligibility_rules`: `id (uuid, PK)`, `scheme_id (FK -> schemes.id)`, `rule_tree (jsonb)`, `version`, `updated_at`.
- `scheme_documents`: `id (uuid, PK)`, `scheme_id (FK -> schemes.id)`, `document_key`, `is_mandatory`, `notes`.
- `scheme_sources`: `id (uuid, PK)`, `scheme_id (FK -> schemes.id)`, `source_title`, `source_url`, `published_date`.

### Citizen Activity & Support Domain
- `bookmarks`: `id (uuid, PK)`, `user_id (FK -> users.id)`, `scheme_id (FK -> schemes.id)`, `created_at`, `UNIQUE(user_id, scheme_id)`.
- `eligibility_results`: `id (uuid, PK)`, `user_id (FK -> users.id)`, `family_member_id (FK -> family_members.id, nullable)`, `scheme_id (FK -> schemes.id)`, `status (eligible | not_eligible | incomplete_profile)`, `explanation (jsonb)`, `evaluated_at`.
- `applications`: `id (uuid, PK)`, `user_id (FK -> users.id)`, `family_member_id (FK -> family_members.id, nullable)`, `scheme_id (FK -> schemes.id)`, `status`, `notes`, `updated_at`.
- `consultations`: `id (uuid, PK)`, `user_id (FK -> users.id)`, `scheme_id (FK -> schemes.id, nullable)`, `subject`, `status`, `assigned_to (FK -> admin_users.id, nullable)`, `created_at`.
- `consultation_messages`: `id (uuid, PK)`, `consultation_id (FK -> consultations.id)`, `sender_type (citizen | admin)`, `sender_id`, `message`, `created_at`.

### Content, Notifications & Admin Domain
- `blogs`: `id (uuid, PK)`, `slug`, `title`, `content`, `language_code`, `status`, `published_at`.
- `announcements`: `id (uuid, PK)`, `title`, `body`, `language_code`, `priority`, `expires_at`.
- `notifications`: `id (uuid, PK)`, `user_id (FK -> users.id)`, `title`, `body`, `is_read`, `created_at`.
- `admin_roles`: `id (uuid, PK)`, `name`, `permissions (jsonb)`.
- `admin_users`: `id (uuid, PK, references auth.users)`, `role_id (FK -> admin_roles.id)`, `email`, `full_name`, `is_active`.
- `audit_logs`: `id (uuid, PK)`, `actor_id`, `action`, `target_table`, `target_id`, `metadata (jsonb)`, `created_at`.

## 3. Indexing & RLS Strategy

- **Indexes:** Composite indexes on `scheme_translations(scheme_id, language_code)`, `schemes(status, government_level)`, `eligibility_results(user_id, scheme_id)`, and GIN index on `schemes(applicable_states)`.
- **RLS:** Citizens can only `SELECT/INSERT/UPDATE/DELETE` rows where `user_id = auth.uid()`. Published schemes and translations are readable by authenticated/anonymous mobile users. Admin tables are restricted to active `admin_users`.
