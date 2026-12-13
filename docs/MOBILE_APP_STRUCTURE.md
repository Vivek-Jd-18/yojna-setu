# Mobile App Structure – YojnaSetu

## 1. Technology Stack

- **Framework:** React Native with Expo (TypeScript strict mode)
- **Navigation:** Expo Router / React Navigation
- **Localization:** `i18next` + `react-i18next` (8 languages)
- **Backend Client:** `@supabase/supabase-js` (using `EXPO_PUBLIC_SUPABASE_ANON_KEY` only)

## 2. Folder Structure (`apps/mobile/`)

```text
apps/mobile/
├── app/                  # Expo Router screens / entry points
├── src/
│   ├── components/       # Reusable UI primitives (Button, Card, Input, Badge, EmptyState)
│   ├── features/         # Domain modules (auth, profile, family, schemes, eligibility, documents, consultations)
│   ├── navigation/       # Navigation types and guards
│   ├── services/         # Supabase API wrappers & offline cache helpers
│   ├── hooks/            # Custom React hooks (useAuth, useLanguage, useEligibility)
│   ├── localization/     # i18next config & 8 language JSON resource bundles
│   ├── theme/            # Colors, typography, spacing, accessibility tokens
│   ├── utils/            # Date/currency formatters, helpers
│   ├── constants/        # App constants
│   └── types/            # Mobile-specific TypeScript types
└── assets/               # Fonts, icons, static images
```

## 3. Navigation Plan

1. **Pre-Auth Flow:** Language Selection -> Welcome/Onboarding -> Sign In / Register.
2. **Main Tab Navigation:**
   - **Home:** Personalized dashboard (eligible schemes, quick actions).
   - **Discover:** Search, filter, and browse Central/State schemes by category.
   - **Saved / Track:** Bookmarked schemes and application status tracker.
   - **Support:** Consultation requests, blogs, announcements.
   - **Profile:** User profile, family members, document readiness, language & settings.
