# YojnaSetu

**YojnaSetu** is an Indian Government Schemes Discovery, Eligibility Checking, and Application Assistance Platform.

It helps Indian citizens and families discover Central and State Government schemes, understand eligibility requirements with explainable rule-based checks, prepare required documents, and follow step-by-step application guidance.

## Project Status

- **Current Phase:** Phase 0 – Project Foundation, Planning & System Architecture
- **Next Phase:** Phase 1 – UI/UX Design System & Mobile Language Foundation

## Repository Structure

```text
yojnasetu/
├── apps/
│   ├── mobile/          # React Native + Expo + TypeScript (8-language citizen app)
│   └── admin/           # React.js + Vite + TypeScript (English-only admin dashboard)
├── packages/
│   └── shared/          # Shared TypeScript types, constants, validators, utilities
├── supabase/            # PostgreSQL migrations, RLS policies, Edge Functions, config
└── docs/                # Complete technical & architectural documentation
```

## Documentation

All architectural, product, database, security, and roadmap documentation lives in [`docs/`](./docs/):

- [Project Overview](./docs/PROJECT_OVERVIEW.md)
- [Product Requirements](./docs/PRODUCT_REQUIREMENTS.md)
- [System Architecture](./docs/SYSTEM_ARCHITECTURE.md)
- [Database Design](./docs/DATABASE_DESIGN.md)
- [Eligibility Engine Design](./docs/ELIGIBILITY_ENGINE_DESIGN.md)
- [Mobile App Structure](./docs/MOBILE_APP_STRUCTURE.md)
- [Admin Panel Structure](./docs/ADMIN_PANEL_STRUCTURE.md)
- [API Architecture](./docs/API_ARCHITECTURE.md)
- [UI/UX Guidelines](./docs/UI_UX_GUIDELINES.md)
- [Localization Strategy](./docs/LOCALIZATION_STRATEGY.md)
- [Security Guidelines](./docs/SECURITY_GUIDELINES.md)
- [Development Roadmap](./docs/DEVELOPMENT_ROADMAP.md)
- [Coding Standards](./docs/CODING_STANDARDS.md)
- [Setup Guide](./docs/SETUP_GUIDE.md)

## Quick Start (Phase 0)

See [docs/SETUP_GUIDE.md](./docs/SETUP_GUIDE.md) for environment requirements and upcoming phase setup instructions.
