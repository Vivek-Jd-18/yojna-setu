# Phase 14: Production Deployment & Launch Runbook – YojnaSetu

## 1. Production Architecture
- **Mobile App (`apps/mobile`):** React Native + Expo + TypeScript (built via Expo EAS for Android & iOS).
- **Admin Dashboard (`apps/admin`):** React + Vite + TypeScript (hosted on Vercel with SPA fallback via `apps/admin/vercel.json`).
- **Backend (`supabase/`):** Supabase PostgreSQL (11 versioned migrations), Supabase Auth, Supabase Storage, and RLS.

## 2. Cost & Account Requirements (Requires User Approval)
| Service | Free Tier | Paid / One-Time Fees |
| :--- | :--- | :--- |
| **Supabase** | Free (500MB DB, 50K MAU) | Pro (\$25/mo) recommended for daily backups & PITR |
| **Vercel** | Free (Hobby) | Pro (\$20/mo) for commercial/team use |
| **Expo EAS** | Free (limited builds) | Paid plans for higher build concurrency |
| **Google Play** | No | \$25 one-time registration fee |
| **Apple Developer** | No | \$99/year |
| **Domain (`yojnasetu.in`)** | No | ~\$10–\$15/year |
| **SMS OTP Provider** | No | Pay-per-SMS (Twilio/MessageBird/etc.) |

## 3. Staged Launch Checklist
1. **Stage 1 – Backend:** Create production Supabase project (`ap-south-1`), run `supabase link` and `supabase db push` for all 11 migrations, and seed the initial `super_admin` in `admin_users`.
2. **Stage 2 – Admin Dashboard:** Connect `apps/admin` to Vercel, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, and deploy.
3. **Stage 3 – Mobile Builds:** Configure EAS secrets (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`), run `eas build --platform android --profile preview` for closed beta, then `--profile production` for store submission.
4. **Stage 4 – Smoke Testing:** Verify auth, RLS isolation, scheme publishing, eligibility checks, and all 8 languages using synthetic test accounts.
