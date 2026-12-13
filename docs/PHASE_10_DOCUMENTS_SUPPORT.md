# Phase 10: Document Utilities & Human Consultation Support – YojnaSetu

## 1. Privacy-First Document Utilities (`documentToolsService.ts`, `DocumentToolsScreen.tsx`)
- **On-Device Processing Only:** Image compression (`high`, `balanced`, `small`), image resizing, and image-to-PDF conversion run locally via `expo-image-manipulator`, `expo-print`, `expo-file-system`, and `expo-sharing`. Files are never uploaded.
- **PDF Compression:** Clearly marked as unsupported locally in Expo (no fake compression button).
- **Temporary File Cleanup:** `cleanupTempFile()` deletes temporary outputs on user action.

## 2. Human Consultation & Support (`supportService.ts`, `HelpSupportScreen.tsx`, `SupportRequestsPage.tsx`)
- **Database (`20261213000010_support_consultation_phase10.sql`):** Extended `support_requests` with categories, scheme/family links, and 7-stage status; added `is_internal_note` to `support_request_messages` with RLS hiding internal notes from citizens.
- **Disclaimer:** Clearly states YojnaSetu is an independent assistance platform, not a government department.
