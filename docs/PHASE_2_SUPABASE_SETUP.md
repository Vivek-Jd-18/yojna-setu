# Phase 2: Supabase Setup Guide – YojnaSetu

## 1. Free-Tier Architecture & Limits
YojnaSetu uses Supabase's free tier for initial development (500 MB database, 1 GB file storage, 50,000 monthly active users). Paid plans are only needed when production traffic, storage, or backup retention exceeds free-tier limits.

## 2. Connecting a Supabase Project (User Steps)
1. Create a free account at [supabase.com](https://supabase.com) and create a new project (select `ap-south-1` Mumbai region for lowest latency in India).
2. Install Supabase CLI locally (`brew install supabase/tap/supabase`).
3. Link your project: `supabase link --project-ref <your-project-id>`.
4. Push migrations: `supabase db push`.
5. Copy `.env.example` to `.env` and fill in `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_ANON_KEY`.

## 3. Key Security Rule
- **Public (`ANON_KEY`):** Safe for mobile and admin frontend bundles; enforced by RLS.
- **Secret (`SERVICE_ROLE_KEY`):** Bypasses RLS. Never expose in mobile or browser code; use only in server-side Edge Functions.
