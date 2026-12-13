# Phase 1 Component Library – YojnaSetu

All reusable UI primitives live in `apps/mobile/src/components/` and are exported from `apps/mobile/src/components/index.ts`:

- **Branding & Layout:** `Logo`, `ScreenContainer`, `ScreenHeader`, `SectionHeading`, `Card`, `BottomNavBar`
- **Buttons:** `Button` (`primary`, `secondary`, `outlined`), `PrimaryButton`, `SecondaryButton`, `OutlinedButton`, `IconButton`
- **Inputs & Selection:** `TextInput`, `PasswordInput`, `SearchInput`, `SelectDropdown`, `RadioOption`, `Checkbox`, `LanguageOptionItem`
- **Feedback & States:** `LoadingIndicator`, `EmptyState`, `ErrorState`, `SuccessMessage`, `InfoBanner`, `ConfirmDialog`

Every interactive component enforces a minimum `48dp` touch target, `accessibilityRole`, `accessibilityLabel`, and `accessibilityState` where applicable.
