# Phase 11: Notifications, Blogs & Analytics – YojnaSetu

## 1. Notifications (`20261213000011_notifications_blogs_analytics_phase11.sql`, `notificationService.ts`, `NotificationsScreen.tsx`)
- **In-App Notifications:** Owner-only RLS, idempotent `event_key` deduplication, mark-as-read and mark-all-read.
- **Push Token Foundation:** `device_push_tokens` table + `registerPushToken()`. Server-side push delivery requires Expo/EAS push credentials configured in Phase 14.

## 2. Blogs & Awareness (`blogService.ts`, `BlogsScreen.tsx`, `BlogsAdminPage.tsx`)
- **Published-Only Visibility:** Public users only see `published` articles with `approved` translations (or English fallback).

## 3. Privacy-Preserving Analytics (`get_phase11_analytics()` RPC, `AnalyticsPage.tsx`)
- Returns aggregate counts only (schemes, eligibility outcomes, support requests, notifications, blogs) with zero raw PII exposed.
