# Project Overview – YojnaSetu

## 1. Product Vision

YojnaSetu ("Bridge to Schemes") is an Indian Government Schemes Discovery, Eligibility Checking, and Application Assistance Platform. Its mission is to bridge the gap between citizens and Central/State welfare schemes by making scheme discovery, eligibility verification, document preparation, and application guidance simple, trustworthy, and accessible in 8 Indian languages.

## 2. Target Audience

YojnaSetu is designed for both individuals and entire households across India:
- **Rural and urban populations** with varying levels of digital literacy.
- **Students, farmers, women, workers, and entrepreneurs** seeking education, livelihood, or financial support.
- **Senior citizens and persons with disabilities** needing pension, healthcare, or assistive schemes.
- **Families across income groups and social categories** managing eligibility at a household level.
- **Educated and tech-savvy users** who want fast, accurate, explainable eligibility checks.

## 3. Core Product Objectives

1. **Unified Discovery:** Centralize Central and State Government schemes in one structured, searchable platform.
2. **Household-First Profiles:** Allow users to manage profiles for themselves and family members to surface schemes for the entire household.
3. **Explainable Eligibility:** Provide transparent, rule-based eligibility checks that explain *why* a user qualifies, *why* they do not, or *what information is missing*.
4. **Actionable Guidance:** Offer clear document checklists, step-by-step application procedures, and official portal links.
5. **Multilingual Accessibility:** Deliver the entire citizen mobile experience in 8 languages (English, Hindi, Gujarati, Marathi, Bengali, Tamil, Telugu, Kannada) with an intuitive, low-cognitive-load UI.
6. **Verified & Trustworthy Content:** Ensure scheme data is sourced from official government portals, versioned, and verified by platform administrators before publication.

## 4. Platform Components

- **Citizen Mobile Application (Android & iOS):** Built with React Native, Expo, and TypeScript. Supports 8 languages.
- **Admin Dashboard (Web):** Built with React.js, Vite, and TypeScript. English-only interface for managing schemes, rules, translations, sources, users, consultations, and analytics.
- **Centralized Backend (Supabase):** PostgreSQL database with Row Level Security (RLS), Supabase Auth, Supabase Storage, and Edge Functions.
