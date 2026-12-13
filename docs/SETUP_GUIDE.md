# Setup Guide – YojnaSetu

## 1. Prerequisites

- **Node.js:** `>= 20.0.0` (verified with `v25.9.0`)
- **npm:** `>= 10.0.0` (verified with `11.12.1`)
- **Git:** `>= 2.x`
- **Expo CLI / Expo Go:** Required starting Phase 1 for mobile development.
- **Supabase CLI:** Required starting Phase 2 for local migrations and Edge Functions.

## 2. Environment Variables

Copy `.env.example` to `.env` in Phase 2 when Supabase credentials are available:
```bash
cp .env.example .env
```
Never commit `.env` or any real credentials to Git.

## 3. External Services (Free-First)

| Service | Purpose | Free Tier | Credentials Needed (Phase 2+) |
| :--- | :--- | :--- | :--- |
| **Supabase** | PostgreSQL, Auth, Storage, Edge Functions | Yes (Free tier: 500MB DB, 50K MAU) | `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` |
| **GitHub** | Source control & CI | Yes | Git/SSH or PAT |
| **Expo (EAS)** | Mobile dev & builds | Yes (Free tier for limited builds) | Expo account (Phase 14) |

## 4. Workspace Commands (Available in Phase 1+)

- `npm run dev:mobile` — Start Expo development server
- `npm run dev:admin` — Start Vite admin dashboard
- `npm run lint` — Run ESLint across workspaces
- `npm run typecheck` — Run TypeScript compiler checks
