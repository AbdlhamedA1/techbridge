# TechBridge

Practical-training platform for student teams: programs, sprints, GitHub code review, mentors,
certificates and payments. This repository holds the **front end**; the back end and the UI design
work are owned by the rest of the team.

Status: **Phase 0 — design system and app scaffolding.** No product pages yet.

## Structure

```
techbridge/
├── apps/
│   ├── landing/      Next.js 16 (App Router) — public, SEO surface
│   └── dashboard/    React 19 + Vite 8 — everything behind sign-in
└── packages/
    └── ui/           @techbridge/ui — tokens and base components
```

Why two apps: the landing page has to be crawlable, so it is Next.js with server rendering and real
metadata. The dashboard is entirely behind authentication, so it does not need SEO and runs as a
plain Vite SPA, which keeps it fast to build and simple to host. Both render from the same
`@techbridge/ui` package, so a token change lands everywhere at once.

## Getting started

```bash
pnpm install          # Node 20.9+ and pnpm 12
pnpm dev              # both apps: landing on :3000, dashboard on :5174
pnpm dev:landing      # one at a time
pnpm dev:dashboard
pnpm build            # production build of both apps
pnpm typecheck        # TypeScript across the workspace
pnpm format           # Prettier
```

## Design system (`packages/ui`)

The visual language comes from the intelly reference: a warm cream page, a near-black sidebar
docked to the edge, soft pastel cards, large radii, very soft shadows and one clean sans.

**Tokens** live in `packages/ui/src/styles/tokens.css` as CSS custom properties. They are the single
source of truth; components never hardcode a value. `packages/ui/src/tokens/tokens.ts` gives typed
handles onto the same variables for inline styles, SVG fills and charts.

| Group | What it holds |
| --- | --- |
| Colour | cream 50–300, ink 300–900, four pastels (lilac, pink, blue, yellow) each with an ink colour, semantic success/warning/danger/info, sidebar roles |
| Typography | Inter Variable, 11 sizes from 11px to 60px, 4 weights, line-height and tracking steps, an Arabic stack |
| Spacing | 4px base, 16 steps from 4 to 128 |
| Radius | 6px to 30px plus pill |
| Elevation | 5 soft warm shadows |

**Components**: `Button` / `ButtonLink`, `Card`, `Input`, `Badge`, `TableShell` (with `Th`, `Td`),
`AppShell` (with `SidebarBrand`, `SidebarNav`, `SidebarSection`, `SidebarItem`, `SidebarFooter`),
`PageHeader`, `Icon`.

```tsx
import "@techbridge/ui/tokens.css";
import "@techbridge/ui/styles.css";
import { AppShell, PageHeader, Card, Button } from "@techbridge/ui";
```

Three rules the system enforces, and later phases should not work around:

1. **Full-bleed layout.** The sidebar is docked to the inline edge and content runs to the opposite
   edge. There is no centred max-width container. `--tb-content-max` is `none` on purpose.
2. **Logical properties only.** `padding-inline`, `margin-inline`, `inset-inline`, `border-start-end`.
   Arabic RTL (`<html lang="ar" dir="rtl">`) mirrors the whole frame with no per-page overrides, and
   technical identifiers (repo names, branch names, hashes) keep `.tb-ltr`.
3. **Accessible by default.** Visible focus rings, 24px minimum touch targets, labels bound to ids,
   status colours always paired with a label (WCAG 2.2 AA).

Breakpoints: 480 / 768 / 900 / 1200 / 1440. Below 900px the sidebar becomes a horizontal pill rail
above the content, so nothing is hidden on mobile.

## Phase plan (draft, from the PRD)

| Phase | Scope |
| --- | --- |
| 0 | Design system, app scaffolding — **done** |
| 1 | Public landing, registration, login and verification (3 pages) |
| 2 | Student core: dashboard, programs, settings |
| 3 | Student advanced: roadmap, team workspace (5 tabs), portfolio |
| 4 | Mentor workspace (5 pages) |
| 5 | Admin workspace (5 pages) |
| 6 | Personal monitor workspace (4 pages) — last, and conditional |

The PRD marks 19 of its 24 pages `AWAITING CONFIRMATION`; those decisions need to close before the
pages they touch are built.

## Conventions

- TypeScript everywhere, `strict` on, no `any` in application code.
- App-local CSS lives next to the app; anything reusable belongs in `packages/ui`.
- The dashboard ships `noindex`; the landing app owns all crawlable metadata.
