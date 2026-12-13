# Phase 2: Storage Design – YojnaSetu

Defined in `supabase/migrations/20261213000003_storage_buckets.sql`:

| Bucket | Access | Max Size | Allowed MIME Types | Policy |
| :--- | :--- | :--- | :--- | :--- |
| `user-documents` | Private | 5 MB | `application/pdf`, `image/jpeg`, `image/png` | Owner-only (`<user_id>/*`) |
| `profile-images` | Private | 2 MB | `image/jpeg`, `image/png`, `image/webp` | Owner-only (`<user_id>/*`) |
| `scheme-public-docs` | Public Read | 10 MB | `application/pdf` | Public read; admin-only write |
| `admin-assets` | Public Read | 5 MB | `image/jpeg`, `image/png`, `image/webp`, `image/svg+xml` | Public read; admin-only write |
