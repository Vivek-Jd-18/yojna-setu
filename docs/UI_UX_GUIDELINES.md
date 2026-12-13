# UI/UX Guidelines – YojnaSetu

## 1. Design Philosophy

YojnaSetu must feel like a **modern, friendly, and trustworthy Indian consumer app**—NOT a traditional government portal or cluttered enterprise dashboard. It must serve both tech-savvy users and users with limited digital literacy.

## 2. Visual & Layout Principles

- **Color Strategy:** Light, clean backgrounds (`#F8FAFC` / `#FFFFFF`) with restrained green (`#15803D` / `#16A34A`) and blue (`#1D4ED8` / `#2563EB`) accents. High contrast for readability.
- **Typography:** Modern sans-serif with proper native-script font support for all 8 languages. Minimum body text size of `16px` on mobile; clear hierarchy.
- **Spacing & Cards:** Generous whitespace, subtle rounded cards (`12px–16px` radius), minimal borders/shadows. Avoid crowding too many cards on one screen.
- **Progressive Disclosure:** Show essential information first (scheme name, key benefit, eligibility badge); reveal detailed rules, exclusions, and steps on demand.

## 3. Accessibility & Usability

- **Touch Targets:** Minimum `48x48dp` for all interactive elements.
- **Iconography:** Clear icons always paired with text labels.
- **States:** Every screen must define clean loading, empty, and error states in plain, empathetic language.
- **Screen Readers & Dynamic Text:** Full `accessibilityLabel` / `accessibilityRole` support and flexible layouts that do not clip when font size increases or when translated text expands.
