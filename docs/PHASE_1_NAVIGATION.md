# Phase 1 Navigation – YojnaSetu

## 1. Stack Structure (`apps/mobile/src/navigation/RootNavigator.tsx`)
Uses `@react-navigation/native-stack` with `headerShown: false`:
1. `LanguageSelection` (Initial route, pre-registration)
2. `WelcomeIntro`
3. `AuthFoundation` (UI foundation only; no Phase 2/3 backend auth)
4. `HomeDashboard` (Includes `BottomNavBar` foundation)
5. `LanguageSettings` (Accessible from Home Dashboard & Settings tab)

## 2. Future Phase Extensibility
Additional feature stacks/tabs (Scheme Discovery, Scheme Details, Family Management, Saved Schemes, Notifications, Support) will plug into `RootStackParamList` in Phases 3–11 without restructuring existing routes.
