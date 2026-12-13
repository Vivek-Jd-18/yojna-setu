# System Architecture – YojnaSetu

## 1. High-Level Architecture

YojnaSetu uses a **Supabase-first modular monorepo architecture** with clear separation between the citizen mobile app, the admin web dashboard, shared domain contracts, and the centralized Supabase backend.

```text
+---------------------------+       +---------------------------+
|   Citizen Mobile App      |       |     Admin Dashboard       |
|  (React Native + Expo)    |       |   (React.js + Vite)       |
|  8 Languages | Anon Key   |       |  English-Only | Anon Key  |
+-------------+-------------+       +-------------+-------------+
              |                                   |
              +-----------------+-----------------+
                                |
                                v
+---------------------------------------------------------------+
|                    Supabase Platform                          |
|  - Supabase Auth (JWT + Role Claims)                          |
|  - PostgreSQL + Row Level Security (RLS)                      |
|  - PostgreSQL Functions (RPC)                                 |
|  - Supabase Edge Functions (Deno / TypeScript)                |
|  - Supabase Storage (Scheme assets, controlled uploads)       |
+---------------------------------------------------------------+
```

## 2. Architectural Decisions

1. **Supabase-First Backend:** Avoids premature standalone Node.js/Express boilerplate. Business logic lives in modular PostgreSQL functions, RLS policies, and Supabase Edge Functions.
2. **Future-Proof Modularity:** Service layers in `apps/mobile/src/services` and `apps/admin/src/services` abstract Supabase calls so a dedicated Node.js + Express backend can be introduced later without rewriting UI/feature layers.
3. **No Microservices:** Single cohesive PostgreSQL database and unified backend platform.
4. **Strict Client/Server Boundary:** Mobile and Admin clients only ever use the public `ANON_KEY`. Privileged operations (e.g., admin role assignment, sensitive audit logging, bulk operations) run inside Edge Functions or `SECURITY DEFINER` PostgreSQL functions with strict authorization checks.

## 3. Data Flow

- **Citizen Reads:** Mobile app queries published schemes and translations via Supabase client -> RLS ensures only `published` schemes are visible.
- **Citizen Writes:** Mobile app updates `users`, `family_members`, `bookmarks`, `applications` -> RLS enforces `auth.uid() = user_id`.
- **Eligibility Evaluation:** Profile + scheme rules evaluated deterministically (client-side for instant preview or via Edge Function/RPC for persisted `eligibility_results`).
- **Admin Operations:** Admin dashboard authenticates via Supabase Auth -> RLS verifies `admin_users` membership and role permissions -> writes trigger `audit_logs`.
