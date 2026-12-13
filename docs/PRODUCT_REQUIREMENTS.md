# Product Requirements – YojnaSetu

## 1. User Roles

1. **Citizen (Mobile App):** Discovers schemes, manages personal and family profiles, runs eligibility checks, saves schemes, tracks applications, uses document checklists, and requests consultations.
2. **Super Admin (Admin Dashboard):** Full platform access, role/permission management, platform settings, audit log review, and scheme approval.
3. **Content / Scheme Manager (Admin Dashboard):** Creates, edits, and verifies schemes, eligibility rules, sources, and translations.
4. **Support / Consultation Coordinator (Admin Dashboard):** Manages citizen consultation requests, blogs, and announcements.

## 2. Mobile Application Modules (8 Languages)

1. **Language Selection:** Pre-registration language picker and in-app language switcher with persistent preference.
2. **User Registration & Authentication:** Phone/email authentication via Supabase Auth with consent management.
3. **User Profile Management:** Personal demographics (age, gender, state/district, category, occupation, income, education, special statuses).
4. **Family Member Management:** Add/edit/remove household members with privacy protections (especially for minors).
5. **Personalized Dashboard:** Highlighted eligible schemes, saved schemes, and pending actions for the user and family.
6. **Government Scheme Discovery:** Browse Central and State schemes.
7. **Scheme Search & Filtering:** Filter by state, category, government level, beneficiary type, and income/age relevance.
8. **Scheme Categories:** Structured browsing (Agriculture, Education, Healthcare, Women & Child, Employment, Housing, Social Welfare, etc.).
9. **Eligibility Checker:** Rule-based evaluation against user or selected family member profile.
10. **Eligibility Result Explanations:** Clear breakdown of matched criteria, failed criteria, exclusions, and missing profile fields.
11. **Scheme Details:** Overview, benefits, eligibility summary, exclusions, official source, and verification date.
12. **Document Checklists:** Required documents per scheme with readiness tracking.
13. **Application Guidance:** Step-by-step instructions and direct links to official government portals.
14. **Saved Schemes:** Bookmark schemes for quick access.
15. **Application Tracking:** Citizen-managed status tracking (e.g., Interested, Preparing Documents, Applied, Approved/Rejected).
16. **Document Utilities:** Personal checklist/readiness tracker without unnecessary sensitive ID storage.
17. **Consultation & Support:** Request assistance or guidance from support coordinators.
18. **Blogs & Announcements:** Informative articles and scheme deadline/update announcements.
19. **Notifications:** Localized alerts for scheme updates, application reminders, and consultation replies.
20. **Profile & Settings:** Language, notification preferences, consent, data export/account deletion.

## 3. Admin Dashboard Modules (English-Only)

1. **Admin Authentication:** Secure login with role-based access control (RBAC).
2. **Admin Dashboard:** High-level KPIs, pending verifications, and recent activity.
3. **Scheme Management:** CRUD operations, versioning, and status lifecycle (Draft, Pending Review, Published, Archived).
4. **Eligibility Rule Management:** Visual/structured builder for AND/OR rule groups and conditions.
5. **Scheme Verification & Approval:** Review workflow with verification dates and reviewer sign-off.
6. **Scheme Source Management:** Track official government URLs, notifications, and gazettes.
7. **Scheme Translation Management:** Manage localized scheme content across all 8 mobile languages.
8. **User Management:** View citizen accounts, handle support/deletion requests.
9. **Family Profile Access:** Strictly authorized, audited access only when required for support/consultation.
10. **Consultation Management:** View, assign, and respond to citizen consultation requests.
11. **Blog Management:** Create, edit, and publish localized/English informational posts.
12. **Announcement Management:** Publish urgent scheme updates and deadlines.
13. **Analytics:** Scheme popularity, eligibility check trends, and language usage.
14. **Audit Logs:** Immutable record of admin actions, rule changes, and sensitive data access.
15. **Role & Permission Management:** Configure admin roles and granular permissions.
16. **Platform Settings:** Feature flags, supported states, and system configuration.

## 4. Non-Functional Requirements

- **Accessibility:** Screen-reader support, dynamic text sizing, high contrast, large touch targets.
- **Performance:** Fast scheme search, offline-friendly cached translations, minimal payload sizes.
- **Security:** Row Level Security (RLS), zero service-role keys in clients, data minimization.
- **Scalability:** Modular Supabase-first architecture capable of future Node.js/Express extraction if needed.
