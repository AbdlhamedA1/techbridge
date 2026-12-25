# TechBridge

Practical-training platform for student teams: programs, sprints, GitHub code review, mentors,
certificates and payments. This repository holds the **front end**; the back end and the UI design
work are owned by the rest of the team.

Status: **Phase 3 done.** Public pages, the student dashboard, programs, settings, the learning
roadmap, the portfolio and the team workspace (sprint board, backlog, standup, pull requests, chat)
are built against demo data. The mentor workspace is next.

## Structure

```
techbridge/
├── apps/
│   ├── landing/      Next.js 16 (App Router) — public pages, SEO surface
│   │   ├── app/(marketing)/    landing page
│   │   ├── app/(auth)/         register, login, verify-email
│   │   ├── components/         marketing + auth components
│   │   ├── content/            all public copy and track data
│   │   └── lib/                validation rules and the auth API contract
│   └── dashboard/    React 19 + Vite 8 — everything behind sign-in
└── packages/
    ├── ui/           @techbridge/ui — tokens and base components
    └── core/         @techbridge/core — domain types, API contracts, validation
```

`@techbridge/core` exists so the two apps never duplicate a rule or a type: the domain model
(`Program`, `Task`, `Meeting`, `Application`, `StudentOverview`), every API contract (`AuthApi`,
`ProgramsApi`, `StudentApi`) and all validation live there once.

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
pnpm lint             # ESLint (flat config)
pnpm format           # Prettier
```

## Public routes

| Route | Page | Notes |
| --- | --- | --- |
| `/` | Landing and track showcase (`PAGE-PUB-01`) | Server-rendered, indexable, JSON-LD, sitemap and robots |
| `/register` | Registration and role onboarding (`PAGE-AUTH-01`) | Client form: role tabs, track picker, CV upload |
| `/login` | Sign in and status (`PAGE-AUTH-02`) | Handles verified, expired, pending and unverified states |
| `/verify-email` | Verification landing | Resend flow, expired and invalid states |

### Student workspace (`apps/dashboard`)

| Route | Page | Notes |
| --- | --- | --- |
| `/student/dashboard` | Student home (`PAGE-STU-01`) | Sprint progress, open tasks, next session, mentor notes, AI summary with sources |
| `/student/programs` | Discovery and applications (`PAGE-STU-02`) | Track filters, search, apply dialog, applications table |
| `/student/programs/:id/roadmap` | Learning roadmap (`PAGE-STU-03`) | Steps with done/current/upcoming, progress, next live session |
| `/student/portfolio` | Portfolio, certificates, evaluations (`PAGE-STU-06`) | Three tabs, each with its own empty state |
| `/student/workspace/:teamId` | Team and Agile workspace (`PAGE-STU-04`) | Five tabs: sprint board, backlog and client brief, standup/review/retro, pull requests, chat and meetings |
| `/student/settings` | Profile and account (`PAGE-STU-07`) | Profile, GitHub link, password change |
| `/design` | Design system preview | Tokens and components, kept as a working reference |

Every screen renders the four reliability states from the PRD: a loading skeleton, an informative
empty state, a recoverable error with retry, and success. The data layer is the shared contract from
`@techbridge/core` with demo implementations in `apps/dashboard/src/api`; the UI labels them as demo
data in the top bar. Add `?state=empty` or `?state=error` to any workspace route to review those
states.

### How the auth forms are wired

The UI talks to one interface, `AuthApi` (`apps/landing/lib/api/types.ts`). Today the only
implementation is a stub that fails loudly with a typed `ServiceNotConnectedError`, so the screens
show an honest "service not connected" notice instead of faking success. When the backend lands,
implement that interface and swap the export in `lib/api/auth.ts`: no component changes.

Validation is pure TypeScript in `apps/landing/lib/validation.ts`, shared by every form and usable
on the server later. Copy lives in `content/` and in the page components, never inline in a
component tree, so a second language is a swap and not a rewrite.

### Browser smoke test

```bash
pnpm build
pnpm --filter @techbridge/landing start &            # :3000
(cd apps/dashboard && npx vite preview --bypass-lock --port 4174 &)
pnpm smoke                                          # landing + auth, 17 checks
pnpm smoke:dashboard                                # student workspace, 17 checks
```

It drives the real pages with the Chrome already installed (via `playwright-core`, no browser
download) and checks rendering, the video dialog, form validation, the API seam, one `h1` per page,
labelled fields, failed requests and console errors.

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

**Components**: `Button` / `ButtonLink`, `Card`, `Input`, `Textarea`, `Badge`, `Avatar`, `Tabs`,
`Notice`, `Progress`, `Dialog`, `Drawer`, `TableShell` (with `Th`, `Td`), `AppShell` (with
`SidebarBrand`, `SidebarNav`, `SidebarSection`, `SidebarItem`, `SidebarFooter`), `PageHeader`,
`Icon`.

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
| 1 | Public landing, registration, login and verification (3 pages) — **UI done, waiting on the auth service** |
| 2 | Student core: dashboard, programs, settings — **done on demo data** |
| 3 | Student advanced: roadmap, portfolio, team workspace (5 tabs) — **done on demo data** |
| 4 | Mentor workspace (5 pages) — **done on demo data** |
| 5 | Admin workspace (5 pages) — **done on demo data** |
| 6 | Personal monitor workspace (4 pages) — **done on demo data** |

The PRD marks 19 of its 24 pages `AWAITING CONFIRMATION`; those decisions need to close before the
pages they touch are built.

Open decisions carried into the next phase:

- **Demo data.** The workspace reads from typed in-memory fixtures in
  `apps/dashboard/src/api/mock`. They are labelled in the UI; replacing them with the real services is
  implementing `ProgramsApi` and `StudentApi` from `@techbridge/core`.

- **Bilingual UI (`DEC-021`, provisional).** The public pages ship in English only. Copy is isolated
  so Arabic and RTL can be added without touching components; the RTL foundation is already in the
  design system.
- **Password reset** is `PROPOSED` in the PRD and is not built.
- **Intro videos** render as cards with an honest "publishing soon" player until the marketing team
  provides files.
- **Email verification** and **CV review** need the identity service and object storage.

## Conventions

- TypeScript everywhere, `strict` on, no `any` in application code.
- App-local CSS lives next to the app; anything reusable belongs in `packages/ui`.
- The dashboard ships `noindex`; the landing app owns all crawlable metadata.

## Backend integration (branch `integration/prep`)

The back end is `khalaf-droid/Taska` (NestJS, every route under `/api/v1`). Nothing
here talks to a live service yet: the app runs on fixtures that carry the same
shapes the API returns, and the switch is one environment variable.

```bash
# fixtures (default)
pnpm dev:dashboard

# the real service
VITE_API_MODE=http VITE_API_BASE_URL=http://localhost:3000 pnpm dev:dashboard
```

### What is in `@techbridge/core`

| Piece | Where | Notes |
| --- | --- | --- |
| `HttpClient` | `src/http/client.ts` | `credentials: "include"` (httpOnly cookies, no Authorization header), single in-flight refresh on 401 via `POST /auth/refresh` with queued replays, typed parsing of `{ errorCode, messageLocaleKey, details, correlationId }`, `AbortSignal` cancellation |
| Keyset pagination | `src/http/pagination.ts` | `{ items, nextCursor }`, `limit` default 25 / max 100, `collectPages`, `KeysetPager` |
| Routes | `src/api/routes.ts` | Every path copied from the controllers; parameterised paths are functions |
| Contracts | `src/api/contracts.ts` | `PublicUserSummary`, admin overview, staff/program/payout/dispute views, monitor listing/booking/wallet/payout views; enums copied from `users.constants.ts` and the monitor schemas |
| Typed clients | `src/api/http-apis.ts` | `SessionApi`, `AdminApi`, `MonitorApi` over those routes |
| Mocks | `src/api/mocks/*` | Same interfaces, demo fixtures, `?state=empty` / `?state=error` |
| i18n | `src/i18n/*` | `en` + `ar` dictionaries keyed by the backend's `messageLocaleKey`, RTL direction helper, unknown keys degrade to a readable label |
| Config | `src/config.ts` | `resolveApiConfig(env)`, base URL normalised to include `/api/v1` |

### Session shell (dashboard)

`AuthProvider` asks `GET /auth/me` on boot (the cookies are httpOnly, so the
client cannot read them), `ProtectedRoute` sends an anonymous visitor to
`/login?next=<path>` and returns them there after sign-in, and a failed refresh
drops the session back to the sign-in screen.

### Performance

Measured with `pnpm --filter @techbridge/dashboard build` on the same machine:

| | Before | After |
| --- | --- | --- |
| JavaScript | 404.41 kB (118.98 kB gzip) in one chunk | 26.32 kB entry (8.61 kB gzip) + shared chunks; each route 2–32 kB |
| Source maps | 1,963 kB shipped | none |
| Fonts | 7 woff2 subsets, 219 kB | 2 Latin subsets, 133 kB |
| `dist/` total | 2.6 MB | 687 kB |
| Design-system preview | in the production bundle | dev-only, compiled out |

Route screens are `React.lazy` chunks, `react-dom`, `react` and the router are
separate long-lived chunks (`manualChunks`), `modulePreload.polyfill` is off, and
the entry preloads only what the first paint needs.

### Verification

```bash
pnpm typecheck
pnpm build
pnpm --filter @techbridge/dashboard preview --port 4175 --bypass-lock &
node scripts/smoke-dashboard.mjs http://localhost:4175     # student + mentor, 63 checks
node scripts/smoke-admin-monitor.mjs http://localhost:4175 # admin + monitor + login, 29 checks
node scripts/screenshots-phase56.mjs http://localhost:4175 /downloads/shots
```

### What is left for "connect"

- **No `GET /monitors/listings/me`.** The monitor listing page can create and
  patch a listing but cannot read its own; it reports the gap instead of guessing
  a route. Needs one read endpoint (or `listings?monitorUserId=me`).
- **No admin review queue.** `PATCH /admin/reviews/:reviewId/moderate` exists, but
  reviews can only be listed per target user, so the trust screen cannot show a
  queue. Needs `GET /admin/reviews?flag=pending`.
- **Students and mentors still run on the app's own demo layer**
  (`apps/dashboard/src/api`), not on `@techbridge/core` clients. Their domain
  clients are not written yet: programs, teams/agile, evaluations, portfolios,
  notifications. Those screens keep working while the rest moves over.
- **CSRF origin guard**: the backend rejects cross-origin writes, so the dashboard
  origin must be in `ALLOWED_CORS_ORIGINS`.
- **Cookie scope**: `COOKIE_DOMAIN` / `COOKIE_SECURE` must cover the dashboard
  origin, or the refresh cookie never arrives.
- **Locale**: the UI ships English; `LocaleProvider` switches `<html dir>` and the
  dictionaries exist for `ar`, but the page copy is not translated yet.
