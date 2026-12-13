# Phase 3: User Onboarding – YojnaSetu

- **4-Step Guided Flow (`OnboardingScreen.tsx`):**
  1. Personal introduction & disclaimer (recommendations are indicative; final eligibility is decided by official departments).
  2. Basic personal information (full name).
  3. Optional profile details (occupation, income bracket) with a **Skip for Now** option.
  4. Completion screen saving `onboarding_completed = true` and `onboarding_completed_at` to `public.profiles`.
- **Database Migration:** `supabase/migrations/20261213000005_onboarding_profile_fields.sql`.
