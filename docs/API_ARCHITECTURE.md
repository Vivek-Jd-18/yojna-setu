# API Architecture – YojnaSetu

## 1. Strategy: Supabase-First

YojnaSetu uses Supabase's auto-generated PostgREST API, PostgreSQL RPC functions, and Supabase Edge Functions (Deno/TypeScript). No standalone Node.js/Express server is used in initial phases.

## 2. Service Boundaries

- **Direct PostgREST (via `supabase-js`):** Standard CRUD for `users`, `family_members`, `bookmarks`, `applications`, and reading `schemes` / `scheme_translations` protected by RLS.
- **PostgreSQL RPC Functions:** Atomic operations such as `submit_scheme_for_review`, `approve_scheme`, or aggregated dashboard counts.
- **Supabase Edge Functions:**
  - Privileged admin operations (e.g., inviting/deactivating `admin_users`).
  - Account deletion / data export workflows.
  - Future AI-assisted translation drafting or document text extraction (human-verified).

## 3. Authentication & Security

- Every request carries a Supabase Auth JWT (`Authorization: Bearer <token>`).
- `ANON_KEY` is used by both Mobile and Admin apps; `SERVICE_ROLE_KEY` is strictly confined to server-side Edge Functions and never shipped to clients.
- Input validation is enforced via shared schemas (`packages/shared/validators`) on the client and PostgreSQL constraints / Edge Function validation on the server.
