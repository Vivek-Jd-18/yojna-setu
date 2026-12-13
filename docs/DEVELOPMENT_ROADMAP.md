# Development Roadmap – YojnaSetu

YojnaSetu follows a strict 15-phase sequential roadmap (Phase 0 to Phase 14):

| Phase | Title | Core Scope & Outcomes |
| :--- | :--- | :--- |
| **Phase 0** | Project planning and architecture | Monorepo structure, `.gitignore`, `.env.example`, `README.md`, and 14 technical docs. |
| **Phase 1** | UI/UX design system and mobile language foundation | Expo app init, theme tokens, reusable UI primitives, `i18next` setup for 8 languages. |
| **Phase 2** | Supabase setup and database architecture | Supabase project, PostgreSQL migrations, RLS policies, indexes, Storage buckets. |
| **Phase 3** | Authentication and onboarding | Citizen auth, pre-auth language selection, consent capture, admin auth foundation. |
| **Phase 4** | User profile and family management | Citizen profile forms, household/family member CRUD, minor privacy guards. |
| **Phase 5** | Admin dashboard foundation | Vite + React admin app, RBAC, layout, audit log viewer, user/role management. |
| **Phase 6** | Government scheme management | Scheme CRUD, versioning, sources, 8-language translation manager, approval workflow. |
| **Phase 7** | Rule-based eligibility engine | Deterministic `rule_tree` evaluator, explainability output, missing-field detection. |
| **Phase 8** | Scheme discovery and personalized dashboard | Citizen home dashboard, search, filters, categories, eligible scheme matching. |
| **Phase 9** | Scheme details and application guidance | Scheme detail view, document checklists, step-by-step guidance, bookmarks, tracking. |
| **Phase 10** | Document utilities and consultation support | Document readiness utilities, citizen consultation requests, admin consultation desk. |
| **Phase 11** | Notifications, blogs and analytics | Localized notifications, blogs/announcements, admin analytics dashboard. |
| **Phase 12** | Complete multilingual implementation and accessibility audit | Full 8-language QA, screen-reader audit, dynamic text sizing, layout stress-testing. |
| **Phase 13** | Security, integration and complete testing | RLS penetration testing, E2E/integration tests, performance & edge-case verification. |
| **Phase 14** | Deployment and production launch | Production Supabase config, EAS mobile builds, admin web hosting, monitoring. |
