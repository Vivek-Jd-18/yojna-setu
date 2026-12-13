# Phase 1 Localization – YojnaSetu

## 1. Supported Languages
1. English (`en`)
2. Hindi (`hi` – हिन्दी)
3. Gujarati (`gu` – ગુજરાતી)
4. Marathi (`mr` – मराठी)
5. Bengali (`bn` – বাংলা)
6. Tamil (`ta` – தமிழ்)
7. Telugu (`te` – తెలుగు)
8. Kannada (`kn` – ಕನ್ನಡ)

## 2. Architecture
- **Engine:** `i18next` + `react-i18next` initialized in `apps/mobile/src/localization/i18n.ts`.
- **Persistence:** `@react-native-async-storage/async-storage` under key `@yojnasetu/preferred_language`.
- **Device Detection:** `expo-localization` checks the device locale on first launch and falls back to `en` if unsupported.
- **Instant Switching:** `useLanguage()` hook updates `i18n.changeLanguage(code)` and persists immediately without restart or logout.
- **Formatters:** `apps/mobile/src/utils/formatters.ts` provides locale-aware `formatCurrencyINR`, `formatNumber`, and `formatDate`.

## 3. Linguistic Review Note
All 8 language JSON bundles contain natural translations for Phase 1 UI strings. Native-speaker linguistic review is recommended before Phase 14 production launch.
