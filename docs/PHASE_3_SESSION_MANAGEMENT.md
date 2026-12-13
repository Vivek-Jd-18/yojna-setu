# Phase 3: Session Management – YojnaSetu

- **Centralized State (`AuthContext.tsx`):** Manages `initializing`, `unauthenticated`, `authenticated`, `email_verification_pending`, `phone_verification_pending`, `recovery_in_progress`, `session_expired`, and `error`.
- **Persistence:** Uses `AsyncStorage` via `getSupabaseClient()` (`autoRefreshToken: true`, `persistSession: true`).
- **Navigation Protection (`RootNavigator.tsx`):** Unauthenticated users see Welcome/Auth; authenticated users with `onboarding_completed = false` see `OnboardingScreen`; completed users see `HomeDashboardScreen`.
