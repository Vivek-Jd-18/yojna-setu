# Localization Strategy – YojnaSetu

## 1. Scope & Separation

- **Mobile App:** Fully multilingual across **8 languages** from Phase 1:
  1. English (`en`)
  2. Hindi (`hi`)
  3. Gujarati (`gu`)
  4. Marathi (`mr`)
  5. Bengali (`bn`)
  6. Tamil (`ta`)
  7. Telugu (`te`)
  8. Kannada (`kn`)
- **Admin Dashboard:** **English-only** UI. No language selector. Administrators manage localized scheme content for all 8 languages in the Scheme Translation Management module.

## 2. Two-Layer Translation Architecture

1. **Interface Localization (Static UI):** Powered by `i18next` and `react-i18next`. Zero hardcoded UI strings; all labels, buttons, validation errors, and empty states use translation keys stored in per-language JSON bundles.
2. **Database-Driven Content Localization (Schemes, Blogs, Announcements):** Stored in `scheme_translations` keyed by `(scheme_id, language_code)` with English fallback if a translation is pending.

## 3. UX & Formatting Requirements

- **Pre-Registration Selection:** Users choose their language on first launch before signing up.
- **Instant Switching & Persistence:** Changing language in Settings updates the UI immediately and persists to local storage + `users.preferred_language`.
- **Regional Formatting:** Dates, numbers, and INR currency (`₹`) formatted using `Intl` / locale-aware helpers.
- **Native-Script Rendering:** Layouts must accommodate 20–40% text expansion and multi-script line heights without clipping.
- **Translation Review:** All scheme translations require human verification before publishing.
