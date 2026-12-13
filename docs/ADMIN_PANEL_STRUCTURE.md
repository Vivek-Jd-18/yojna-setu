# Admin Panel Structure – YojnaSetu

## 1. Technology Stack & Language Policy

- **Framework:** React.js + Vite + TypeScript (strict mode)
- **Language:** **English-only** UI (no language switcher). Administrators manage scheme translations for all 8 mobile languages inside content forms.
- **Backend Client:** `@supabase/supabase-js` (using `VITE_SUPABASE_ANON_KEY` only)

## 2. Folder Structure (`apps/admin/`)

```text
apps/admin/
├── src/
│   ├── components/       # Shared admin UI (DataTable, Modal, StatusBadge, FormFields)
│   ├── features/         # Domain modules (schemes, rules, translations, users, consultations, audit)
│   ├── layouts/          # Sidebar, Header, AuthLayout, DashboardLayout
│   ├── pages/            # Route pages
│   ├── services/         # Supabase client & admin service wrappers
│   ├── hooks/            # Custom hooks (useAdminAuth, usePermissions)
│   ├── utils/            # Formatters, validators
│   └── types/            # Admin-specific types
└── public/
```

## 3. Roles & Permissions (RBAC)

- **Super Admin:** Full access to all modules, role management, platform settings, and audit logs.
- **Scheme Manager:** Create/edit schemes, eligibility rules, sources, and translations; submit for review.
- **Reviewer / Approver:** Verify official sources and approve/publish schemes.
- **Support Coordinator:** Manage consultations, blogs, and announcements; audited access to user/family profiles only when handling an active consultation.
