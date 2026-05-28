# Expense Tracking SaaS Blueprint

## 1) Product Architecture

### Domain model

- User -> Workspace -> Projects -> Expenses
- Workspace is the security and data isolation boundary.
- A user can own or join multiple workspaces (personal, freelance, business).

### Core bounded contexts

- Auth and identity
- Workspace management
- Projects and categories
- Expenses and attachments
- Budgets and recurring engine
- Analytics and reporting

### Runtime architecture

- Next.js App Router with Server Components by default
- Server Actions for mutations close to UI
- Route Handlers for integrations, webhooks, and exports
- Prisma ORM + PostgreSQL as source of truth
- Optional object storage (UploadThing or S3)

## 2) Database Schema

Implemented in [prisma/schema.prisma](../prisma/schema.prisma) with:

- Auth: User, Account, Session, VerificationToken
- SaaS domain: Workspace, WorkspaceMember, Project, Category, Expense, Budget, RecurringExpense, Attachment, Tag, ExpenseTag
- Indexing for high-volume queries by workspace, date, type, category, project
- Decimal fields for financial precision (`Decimal(14,2)`)

## 3) Folder Structure

```txt
app/
  (auth)/sign-in/
  (dashboard)/dashboard/
  api/auth/[...nextauth]/
modules/
  workspaces/
  projects/
  categories/
  expenses/
  budgets/
  recurring/
  reports/
  attachments/
  dashboard/
server/
  auth/
  security/
  observability/
database/
components/
lib/
types/
hooks/
prisma/
docs/
```

Feature module contract:

- `components/`
- `server/` (services/actions)
- `schemas/` (Zod input contracts)
- `types/`
- `hooks/`
- `validations/`

## 4) API and Server Design

### Command path (writes)

- UI form -> Server Action -> Zod parse -> authorization check -> Prisma transaction -> revalidate path/tag

### Query path (reads)

- Server Component -> service function (`modules/*/server`) -> Prisma optimized read -> streamed UI

### Route handlers

- `/api/auth/[...nextauth]` for Auth.js
- Future `/api/reports/csv` and `/api/reports/pdf`
- Future `/api/webhooks/storage` and `/api/integrations/*`

## 5) Step-by-Step Implementation Roadmap

1. Foundation (done in this scaffold): env, auth, db schema, modular structure.
1. Workspace onboarding: create workspace + default categories + default budgets.
1. Expense CRUD: create, edit, delete, list with filters/pagination/sort.
1. Project and category management with parent category support.
1. Dashboard analytics cards + trends + breakdown charts.
1. Budget engine with threshold alerts.
1. Recurring scheduler worker and generated transactions.
1. Reports: CSV and PDF exports.
1. Receipt pipeline: UploadThing/S3 + attachment metadata.
1. Observability and hardening: logging, rate limiting, audit logs.

## 6) UI Structure

- Marketing and sign-in routes under `(auth)` and root page
- Product routes under `(dashboard)`
- Shared UI primitives in `components/ui`
- Domain widgets in `components/dashboard` and `modules/*/components`

Planned product IA:

- Dashboard
- Transactions
- Projects
- Categories
- Budgets
- Reports
- Settings

## 7) Reusable Component Strategy

- Primitive UI components (`Button`, `Input`, `Card`) as the base
- Domain-specific composed components (for example ExpenseTable, BudgetProgress)
- Data widgets accept typed props from service layer (no direct DB calls in clients)
- Shared utility `cn` for Tailwind composition

## 8) Auth Flow

- Auth.js with Prisma adapter + credentials provider
- Route protection in Next.js 16 `proxy.ts`
- Session strategy: JWT sessions for credentials compatibility
- Server-side guard via `auth()` and `requireSession()` in service entry points
- OAuth-ready extension path by adding providers in `server/auth/options.ts`

## 9) Deployment Strategy

### Recommended

- Hosting: Vercel (web) + managed Postgres (Neon/Supabase/RDS)
- Object storage: UploadThing or S3-compatible storage
- Cron/worker: Vercel Cron + queue/worker for recurring generation

### CI/CD

- PR checks: lint + typecheck + Prisma validate
- Migrations on deploy (`prisma migrate deploy`)
- Environment validation at startup via `server/env.ts`

## 10) Future Scaling Strategy

- Move heavy analytics/report generation to async jobs
- Add read models/materialized views for dashboard hotspots
- Cursor pagination for large transaction lists
- Introduce caching for expensive dashboard aggregates
- Add tenant-level usage metering and billing hooks

## Security and Engineering Notes

- Always validate workspace membership before data access
- Add per-user and per-IP rate limiting for auth and mutation endpoints
- Enforce strict Zod contracts at action boundaries
- Keep secrets server-only (`server/*`, route handlers, server actions)
- Store only storage keys and metadata for files; avoid public-by-default URLs

## AI-Ready Extensions

Planned extension points:

- `modules/expenses/server/ai-categorize.ts` for auto-categorization
- Receipt OCR pipeline worker -> extracted fields -> suggested expense draft
- Forecast service for spending prediction
- Insight engine for anomaly and trend narratives
- Finance copilot endpoint with workspace-scoped retrieval
