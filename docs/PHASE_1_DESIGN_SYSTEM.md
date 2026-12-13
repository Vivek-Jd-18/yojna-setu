# Phase 1 Design System – YojnaSetu

## 1. Brand Identity
- **Logo (`Logo.tsx`):** Clean SVG bridge arch connecting citizens to benefits, paired with the localized `YojnaSetu` wordmark. Contains no government emblems or national seals.
- **Visual Tone:** Light background (`#F8FAFC`), crisp white surfaces (`#FFFFFF`), welfare green (`#15803D`) primary, and civic blue (`#1D4ED8`) secondary accents.

## 2. Color Tokens (`apps/mobile/src/theme/colors.ts`)
- `primary`: `#15803D`, `primaryLight`: `#DCFCE7`, `primaryDark`: `#166534`
- `secondary`: `#1D4ED8`, `secondaryLight`: `#DBEAFE`, `secondaryDark`: `#1E40AF`
- `background`: `#F8FAFC`, `surface`: `#FFFFFF`, `surfaceSubtle`: `#F1F5F9`
- `textPrimary`: `#0F172A`, `textSecondary`: `#475569`, `textMuted`: `#64748B`
- `success`: `#15803D`, `warning`: `#B45309`, `error`: `#B91C1C`, `info`: `#1D4ED8`

## 3. Typography (`apps/mobile/src/theme/typography.ts`)
Uses platform system fonts (`System` on iOS, `Roboto` on Android) with full native-script support for Devanagari, Gujarati, Bengali, Tamil, Telugu, and Kannada, and generous line heights (`24px`–`34px`) to prevent multi-script clipping.

## 4. Spacing & Layout (`apps/mobile/src/theme/spacing.ts`)
- `spacing`: `xs=4`, `sm=8`, `md=16`, `lg=24`, `xl=32`, `xxl=48`
- `minTouchTarget`: `48` logical points
- `borderRadius`: `sm=8`, `md=12`, `lg=16`, `full=9999`
