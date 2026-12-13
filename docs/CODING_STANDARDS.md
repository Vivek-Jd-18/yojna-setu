# Coding Standards – YojnaSetu

## 1. TypeScript & Tooling

- **Strict Mode:** `"strict": true` in all `tsconfig.json` files. Avoid `any`; use `unknown` with type guards.
- **Formatting & Linting:** Prettier for formatting, ESLint for static analysis.
- **Shared Code:** Place cross-app domain types, constants, and validators in `packages/shared/`. Keep mobile-only and admin-only code strictly separated.

## 2. Naming & Structure

- **Files:** `PascalCase.tsx` for React components; `camelCase.ts` for hooks (`useAuth.ts`), services (`schemeService.ts`), and utilities.
- **Components:** Small, single-purpose, functional components with explicit prop interfaces. Extract reusable UI primitives into `components/`.
- **Error Handling:** Never swallow errors silently. Map Supabase/network errors to user-friendly, localized messages on mobile and clear diagnostic messages on admin.
