# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Stack

Next.js **16.2.2** (App Router) on React **19.2.4**, TypeScript, TailwindCSS 3 with shadcn/Radix UI, TanStack Query, react-hook-form + zod, sonner toasts, lucide-react icons, recharts. No test framework is configured.

The `@AGENTS.md` import above is load-bearing: Next 16 has breaking changes from earlier majors. Consult `node_modules/next/dist/docs/` before writing Next-specific code (routing, caching, metadata, server/client boundaries) — don't rely on training-data recall.

## Commands

```bash
npm run dev      # next dev — local dev server on :3000
npm run build    # next build — production build
npm run start    # next start — serve a built app
npm run lint     # eslint (flat config, eslint.config.mjs)
```

There is no test runner, no typecheck script (`tsc --noEmit` works if you need one), and no CI config in the repo.

## Architecture

**Mock-data prototype, not a real app.** Every page is a client component (`"use client"`) that imports static fixtures inline or from `lib/constants.ts`. There are no API routes, no server actions, no database, no auth. Adding a backend means introducing all of that — don't assume any of it exists.

**Routing (`app/`).** App Router with one route per top-level section: `campaigns/`, `templates/`, `landing-pages/`, `groups/`, `sending-profiles/`, `analytics/`, `settings/`. Dynamic detail route at `app/campaigns/[id]/page.tsx`. Root `app/page.tsx` is the dashboard. `app/layout.tsx` wraps everything in `<Providers>` + a fixed `AppSidebar` + `TopBar` shell; each page renders inside the scrollable `<main>`.

**Providers (`lib/providers.tsx`).** Single client-side `Providers` tree: `QueryClientProvider` (5-minute default `staleTime`) → `TooltipProvider` → `Toaster` (sonner). React Query is wired but unused — there are no real queries yet.

**Components.**
- `components/ui/` — shadcn-generated Radix primitives (button, dialog, dropdown-menu, table, etc.). Treat as the design-system layer; extend rather than fork.
- `components/layout/` — `AppSidebar`, `TopBar`, `PageHeader`. The sidebar holds its own org-switcher and nav fixtures (it does *not* read from `lib/constants.ts` — both exist and have drifted; if you change nav, check both).
- `components/dashboard/`, `components/campaigns/`, `components/reports/` — feature components used by the corresponding routes.

**Types (`types/index.ts`).** Shared domain interfaces: `Campaign`, `Template`, `Group`, `SendingProfile`, `LandingPage`, `Activity`, `StatMetric`, `Organization`. Note that `app/campaigns/page.tsx` re-declares its own `Campaign` interface with extra fields (`sent`, `opened`, `clicked`, etc.) — the global one in `types/` is a smaller subset.

**Styling.** Tailwind theme is driven by HSL CSS variables in `app/globals.css`. Domain-specific palette extensions in `tailwind.config.ts`: `threat-{critical,high,medium,low,info}` and a separate `sidebar-*` namespace. Custom keyframes/animations (`fade-up`, `pulse-glow`, `slide-in-feed`, `flash-red`, `flash-green`) are used heavily — prefer them over ad-hoc CSS. Fonts: Inter (sans) + JetBrains Mono (mono), loaded via Google Fonts in `globals.css` (not via `next/font`).

**TS config.** `strict: false`, `noUnusedLocals: false`, `noUnusedParameters: false`, path alias `@/*` → repo root. Don't tighten these without the user's say-so — a lot of existing code relies on the looseness.
