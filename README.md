# Project Spend

A modern, full-stack expense tracking SaaS for both personal finance and project/client-based expense operations.

## Stack

- Next.js 16 (App Router)
- TypeScript
- PostgreSQL + Prisma ORM
- Auth.js (NextAuth) + Prisma Adapter
- Tailwind CSS
- Zod + React Hook Form
- TanStack Table + Recharts
- UploadThing / S3-ready attachment architecture

## Quick Start

1. Install dependencies.

```bash
npm install
```

1. Create an environment file.

```bash
cp .env.example .env
```

1. Set `DATABASE_URL`, `NEXTAUTH_SECRET`, and related credentials.

1. Generate Prisma client.

```bash
npm run db:generate
```

1. Run migrations (or push schema in local dev).

```bash
npm run db:migrate
# or
npm run db:push
```

1. Start development server.

```bash
npm run dev
```

## Core Paths

- Prisma schema: `prisma/schema.prisma`
- Auth config: `server/auth/options.ts`
- Route protection: `proxy.ts`
- Env validation: `server/env.ts`
- Architecture blueprint: `docs/expense-saas-blueprint.md`

## Feature Architecture

Each feature in `modules/*` follows:

- `components/`
- `server/`
- `schemas/`
- `types/`
- `hooks/`
- `validations/`

This keeps mutation/query logic close to each domain while preserving strict boundaries.

## Scripts

- `npm run dev`
- `npm run build`
- `npm run start`
- `npm run lint`
- `npm run db:generate`
- `npm run db:migrate`
- `npm run db:push`
- `npm run db:studio`

## Notes

- Credentials auth is scaffolded and OAuth-ready.
- Use Server Actions for mutations and Route Handlers for integrations/exports.
- Add robust workspace authorization checks in every module service before production rollout.
