# Phase 9: Scheme Details & Application Guidance – YojnaSetu

## 1. Database (`supabase/migrations/20261213000009_scheme_details_guidance_phase9.sql`)
- `user_document_progress`: Tracks citizen document checklist preparation per `(user_id, family_member_id, scheme_id, document_id)` with owner-only RLS.
- `user_application_records`: Self-reported application status tracking (`planning`, `preparing_documents`, `submitted`, `under_review`, `info_requested`, `approved`, `rejected`, `withdrawn`) with owner-only RLS.

## 2. Mobile Experience (`SchemeDetailScreen.tsx` & `schemeDetailService.ts`)
- Displays published scheme details with approved translations (and base fallback).
- Interactive document checklist with explicit notice that marking a document as prepared does not verify official acceptance.
- External official portal links gated behind a `ConfirmDialog` warning.
- Native `Share.share` integration sharing only public scheme information (zero personal/family data).
