# Bugtrack

Bugtrack is the foundation for an AI-powered software development and bug
tracking platform. This repository currently contains **Module 1: project
structure and initial setup**. Product workflows and external integrations are
intentionally not implemented yet.

## Technology foundation

- Next.js App Router, React, TypeScript, and Tailwind CSS
- shadcn/ui configuration with Lucide icons
- Supabase Auth, PostgreSQL, and Storage (not connected yet)
- Vercel AI SDK, OpenAI provider, and E2B SDK (not connected yet)
- A separate Python `agent-service` boundary for future OpenHands work
- Vitest, Testing Library, and Playwright

## Getting started

1. Install Node.js 20.19+ or 22.12+ (required by the build and test tooling).
2. Install JavaScript dependencies with `npm install`.
3. Copy `.env.example` to `.env.local` and fill in credentials only when a
   later module requires them.
4. Start the development server with `npm run dev`.

Useful checks:

```sh
npm run typecheck
npm run lint
npm run test
npm run build
```

Playwright browser binaries may need to be installed separately with
`npx playwright install`.

## Repository structure

- `public/` — static images, icons, logos, and fonts.
- `src/app/` — public, authentication, and role-based App Router routes, plus
  future API Route Handlers.
- `src/components/` — reusable UI, shared layout, landing, editor, and
  notification components.
- `src/features/` — feature-oriented modules, kept separate from route and UI
  concerns.
- `src/lib/` — shared infrastructure boundaries for Supabase, authorization,
  AI, GitHub, validation, and sandbox clients.
- `src/services/` — server-side business operations used by Route Handlers.
- `src/hooks/`, `src/types/`, `src/constants/`, and `src/config/` — shared
  client hooks, type definitions, constants, and configuration.
- `supabase/` — database configuration, migrations, and seed data.
- `agent-service/` — isolated Python service boundary; no OpenHands package or
  integration is assumed or installed in the Next.js application.
- `tests/` — unit, integration, end-to-end, and fixture areas.
- `docs/` — architecture, database, API, and development documentation.

## Security boundaries

The `.env.example` file contains variable names with empty values only.
`NEXT_PUBLIC_*` values are public browser configuration; service-role,
AI-provider, E2B, and GitHub credentials must remain server-side and must
never be exposed to client components. Role access must be enforced by
server-side authorization, not only by hiding navigation. GitHub push
permissions are reserved for administrators. Tester execution and developer
AI workspaces must remain isolated.

No Supabase, AI, GitHub, or sandbox integration is active in this module.
