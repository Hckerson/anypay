# AnyPay Design OS — Setup Checklist

*v1.0 · 5 Dec 2026 · Read with [Phase 7](phase-7-frontend-architecture.md), [Phase 7b](phase-7b-backend-architecture.md) and [Phase 8](phase-8-implementation-roadmap.md) · Index: [ARTIFACT_INDEX](ARTIFACT_INDEX.md)*

AnyPay is **not greenfield**. The `Hckerson/anypay` pnpm monorepo already has `frontend/` (Next.js starter) and `backend/` (NestJS starter). This checklist **verifies** that setup and prepares it for the build. Nothing here creates a project or installs a package without approval.

---

## Table of Contents

1. [Ground Rules](#1-ground-rules)
2. [Pre-Implementation Reading](#2-pre-implementation-reading)
3. [Concepts to Understand](#3-concepts-to-understand)
4. [Toolchain](#4-toolchain)
5. [Repository Layout Check](#5-repository-layout-check)
6. [Accounts and Keys](#6-accounts-and-keys)
7. [Backend Environment](#7-backend-environment)
8. [Frontend Environment](#8-frontend-environment)
9. [Data Services (Neon + Upstash)](#9-data-services-neon--upstash)
10. [Contract Sync](#10-contract-sync)
11. [Folder Structure Preparation](#11-folder-structure-preparation)
12. [Dependencies](#12-dependencies)
13. [Testing Setup](#13-testing-setup)
14. [Developer Workflow and Gates](#14-developer-workflow-and-gates)
15. [Live Preflight](#15-live-preflight)
16. [Verification Checklist](#16-verification-checklist)

---

## 1. Ground Rules

- [ ] **Host rules win.** `frontend/.claude/CLAUDE.md` and `backend/.claude/CLAUDE.md` override this design OS on any conflict.
- [ ] **No installs without approval.** Never run `pnpm add` or hand-edit `package.json` until the owner approves. A proposed dependency goes through the `stackcraft` skill first ([Phase 7 §12](phase-7-frontend-architecture.md)).
- [ ] **Heavy jobs one at a time.** `tsc --noEmit`, Jest/Vitest, `next build`, whole-project ESLint, Playwright, `docker compose up` and dev servers are heavy. Before starting one:
  - [ ] Check nothing heavy is already running: `pgrep -fl 'tsc --noEmit|vitest|jest|next build|eslint|playwright|docker.compose (up|build)'`
  - [ ] Check headroom: `uptime; memory_pressure | tail -1` (wait if load > 32 or free memory < 20 %)
  - [ ] Scope narrowly: one package, one test file
  - [ ] Stop any dev server or headless browser you started
- [ ] **No keys in git.** `.env*` files stay untracked; only `.env.example` is committed (BR-10).
- [ ] **Never edit `frontend/lib/contract/`.** It is generated.

## 2. Pre-Implementation Reading

Read in this order before writing code:

- [ ] [Phase 1 — Product Vision](phase-1-product-vision.md): generations, business rules, invariants
- [ ] [Phase 3 — Information Architecture](phase-3-information-architecture.md): routes, permissions, taxonomy
- [ ] [Phase 7 — Frontend Architecture](phase-7-frontend-architecture.md) (frontend engineers)
- [ ] [Phase 7b — Backend Architecture](phase-7b-backend-architecture.md) (backend engineers)
- [ ] [Phase 8 — Roadmap](phase-8-implementation-roadmap.md): today's sprint row
- [ ] `docs/TEAM_BRIEFING.md`: hackathon rules (wins on rule conflicts)

## 3. Concepts to Understand

- [ ] **Personas:** vendor PER-V, buyer PER-B, judge PER-J, machine PER-M, operator PER-O
- [ ] **Generations:** G1 price · G2 route · G3 vendor · G4 settlement · G5 counterparty; D1 builds G1 + G2 routed premium
- [ ] **Invariants:** INV-1…INV-12; status is decided by the server from chain data only
- [ ] **Money:** integer minor units end to end; one decimal → `BigInt` boundary in `backend/src/lib/money.ts`
- [ ] **Navigation:** `(public)` and `(vendor)` route groups
- [ ] **Interaction contracts:** IC-01…IC-32 define behaviour; look is decided per page at build time (`pagecraft`)
- [ ] **Networks:** devnet is the judge default; mainnet uses Jupiter; CoinGecko prices are always live mainnet data

## 4. Toolchain

| Tool | Expected | Check |
|---|---|---|
| Node | 22.x (machine has v22.19.0) | `node -v` |
| pnpm | version pinned in root `packageManager` (`pnpm@12.16.1`) | `pnpm -v` |
| Git | any recent | `git --version` |
| Docker | only for backend integration tests (Testcontainers) | `docker info` (do not start compose unless needed) |
| Editor | open `anypay.code-workspace` | — |

- [ ] Node matches
- [ ] pnpm matches the root `packageManager`
- [ ] `pnpm install` has been run at the root (workspace install; also runs `prisma generate` via backend `postinstall`)

## 5. Repository Layout Check

- [ ] Root has `pnpm-workspace.yaml`, `package.json`, `anypay.code-workspace`
- [ ] Root scripts present: `dev:backend`, `dev:frontend`, `build:*`, `type-check`, `lint`, `test:backend`, `test:frontend`, `openapi:check`, `contract:check`
- [ ] `frontend/` scripts present: `dev`, `build`, `type-check`, `test` (Vitest), `lint`, `contract`, `contract:check`, `codemod:extract-hooks`
- [ ] `backend/` scripts present: `start:dev`, `build`, `type-check`, `lint`, `test`, `test:e2e`, `test:integration`, `openapi`, `openapi:check`, `keys:generate`, `preflight`, `db:seed`
- [ ] `frontend/app/` currently holds only `layout.tsx` (expected; pages come from Phase 8)
- [ ] `frontend/.gitignore` ignores `/generated/*` except `design-os/`, which is tracked so the team shares the spec
- [ ] Backend starter modules present and untouched: `core/auth`, `core/users`, `core/stats`, `core/health`

## 6. Accounts and Keys

Each owner obtains their own; nothing is shared in chat or git.

| Item | Owner | Where | Notes |
|---|---|---|---|
| CoinGecko hackathon key (Analyst) | Each teammate claims their own; deployed backend uses the team lead's | Claim form in the brief, closes **12 Dec 23:59 UTC** | Personal; never share or publish |
| Helius RPC (devnet + mainnet) | Emmanuel | Helius dashboard | Never rely on public RPC while judges test |
| Jupiter API key | Emmanuel | developers.jup.ag/portal | Mainnet only |
| Vercel project(s) | Emmanuel (team lead) | Vercel | Frontend + backend |
| Neon Postgres | Emmanuel | Vercel Marketplace (`vercel install neon`) | Injects credentials |
| Upstash Redis | Emmanuel | Vercel Marketplace (`vercel install upstash`) | Needs `rediss://` TCP URL for ioredis |
| Devnet wallet with SOL/USDC | Every tester | Phantom or Solflare + faucets | For F-06 |
| Small funded mainnet wallet | Emmanuel | — | For milestone M4 only |

- [ ] Every row has an owner and status

## 7. Backend Environment

Copy `backend/.env.example` to `backend/.env` (untracked) and fill every key. Key names in the example today:

| Key | Purpose | Source |
|---|---|---|
| `NODE_ENV` | runtime mode | — |
| `DATABASE_URL` | Postgres | Neon |
| `REDIS_URL` | Redis (`rediss://`) | Upstash |
| `JWT_PRIVATE_KEY`, `JWT_PUBLIC_KEY` | RS256 session keys, base64 PEM | `pnpm --filter anypay-backend keys:generate` |
| `PORT`, `ADMIN_PORT` | API and admin/metrics ports | — |
| `FRONTEND_URL` | CORS origin | deploy URL |
| `THROTTLE_LIMIT` | public rate limit | — |
| `OTEL_SERVICE_NAME` | `anypay-api` | brief §9 |
| `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` | traces | optional |
| `COINGECKO_API_BASE_URL`, `COINGECKO_API_KEY` | CoinGecko Pro API | §6 |
| `SOLANA_DEVNET_RPC_URL`, `SOLANA_MAINNET_RPC_URL` | Helius | §6 |
| `JUPITER_API_BASE_URL`, `JUPITER_API_KEY` | Jupiter Swap V2 | §6 |

Keys [Phase 7b §1](phase-7b-backend-architecture.md) adds as features land (add to `env.validation.ts` and `.env.example` in the same change):

- [ ] `LIVE_ENABLED` (mainnet invoices allowed on this deploy)
- [ ] `QUOTE_TTL_MS` (60 000)
- [ ] `SLIPPAGE_BPS` (50–100)
- [ ] `SAFETY_*` thresholds (BR-7)
- [ ] `VERIFY_WINDOW_MS`
- [ ] `RECEIPT_SIGNING_KEY` (G5, Deferred)

Checks:
- [ ] `backend/.env` exists and is git-ignored
- [ ] Every key in `.env.example` has a value in `.env`
- [ ] Env validation passes at boot (Zod in `common/config/env.validation.ts`)

## 8. Frontend Environment

Current key names in `frontend/.env.local`:

| Key | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend base URL |
| `JWT_PUBLIC_KEY` | Verify sessions server-side (G3) |

- [ ] Both set; `JWT_PUBLIC_KEY` matches the backend pair
- [ ] No secret key ever has a `NEXT_PUBLIC_` prefix
- [ ] No `frontend/.env.example` by design (owner decision, 5 Dec); confirm the root README lists `NEXT_PUBLIC_API_URL` and `JWT_PUBLIC_KEY` (QA-B04)
- [ ] Wallet `Connection` uses the backend RPC proxy `/api/rpc/{network}`; no RPC URL in frontend env (resolved, see §16 note)

## 9. Data Services (Neon + Upstash)

- [ ] Neon database created; `DATABASE_URL` points to it (pooled URL for the app)
- [ ] Upstash database created; `REDIS_URL` uses the TCP `rediss://` form
- [ ] Prisma migrations applied once the Phase 7b models exist (backend owner runs; not part of this checklist's read-only verification)
- [ ] Readiness endpoint reports DB and Redis healthy on staging

## 10. Contract Sync

The frontend's typed client is generated from the backend's OpenAPI document.

```
backend:  pnpm openapi          # nest build + emit backend/openapi.json   (heavy: build)
frontend: pnpm contract         # regenerate frontend/lib/contract from ../backend/openapi.json
check:    pnpm openapi:check    # backend document current
          pnpm contract:check   # frontend contract matches the document
```

- [ ] Run the backend step before the frontend step, never in parallel
- [ ] Every AnyPay controller method carries `@ApiEnvelope(Dto)` so responses are typed (QA-L03)
- [ ] `BigInt` fields documented as strings (`format: int64`)
- [ ] Regenerate after **every** DTO or route change

## 11. Folder Structure Preparation

Create folders only as the first file lands in them (no empty scaffolding). Target paths:

**Frontend** ([Phase 7 §2](phase-7-frontend-architecture.md))
- [ ] `app/(public)/`, `app/(vendor)/` route groups
- [ ] `components/ui/` via the shadcn CLI on the `base` base (Base UI)
- [ ] `components/common/`, `components/providers/`, feature folders (`invoice/`, `pay/`, `receipt/`, …)
- [ ] `lib/money/`, `lib/pay/`, `lib/solana/`, `lib/validations/`

**Backend** ([Phase 7b §1](phase-7b-backend-architecture.md))
- [ ] `src/modules/pay/<module>/` per module
- [ ] `src/common/repos/<domain>.repo.ts` per model
- [ ] `src/common/enums/money.ts`, `pay.ts`, `external.ts`
- [ ] `src/lib/money.ts`, `safety.ts`, `ranking.ts`

## 12. Dependencies

Already installed and to be reused:

- [ ] Frontend: `@base-ui/react`, `@tanstack/react-query`, `@solana/web3.js` (v1), `@solana/wallet-adapter-base`, `-react`, `-react-ui`, `qrcode.react`, `zod`, `jose`, `@tabler/icons-react`, `motion`
- [ ] Backend: `@solana/web3.js` (v1), `@solana/spl-token`, `@solana/pay` (0.2), `@solana/actions`, `@prisma/client`, `ioredis`, `@nestjs/throttler`, `nestjs-pino`, OpenTelemetry, `prom-client`, `zod`
- [ ] Pins respected: **do not upgrade** `@solana/web3.js` to 3.x or `@solana/pay` to 1.x during the hackathon
- [ ] No other dependency is specified by this OS. Anything new is proposed through `stackcraft`, recorded, then installed only after owner approval

## 13. Testing Setup

| Layer | Tool (existing) | Command | Scope tip |
|---|---|---|---|
| Frontend unit/component | Vitest | `pnpm --filter anypay-frontend test -- <file>` | one file at a time |
| Backend unit | Jest | `pnpm --filter anypay-backend test -- <path>` | one spec |
| Backend HTTP E2E | Jest + Supertest | `pnpm --filter anypay-backend test:e2e` | zero Docker |
| Backend integration | Jest + Testcontainers | `pnpm --filter anypay-backend test:integration` | needs Docker; heavy |
| Browser E2E | none installed | — | propose via stackcraft before adding |

- [ ] Fixtures come from recorded real API responses only (BR-8)
- [ ] Each invariant gets a named test before its feature is Verified (QA-L07)

## 14. Developer Workflow and Gates

No git hooks run in either app. Gate manually before every merge, one command at a time:

**Frontend**
- [ ] `pnpm type-check`
- [ ] `pnpm lint`
- [ ] `pnpm contract:check`

**Backend**
- [ ] `pnpm type-check`
- [ ] `pnpm lint`
- [ ] `pnpm test`
- [ ] `pnpm test:e2e -- --detectOpenHandles`
- [ ] `pnpm test:integration` (when Docker is running)
- [ ] `pnpm openapi:check` → if changed, `pnpm openapi`, then `pnpm contract` in frontend

**Conventions**
- [ ] Prettier via `pnpm format` in each package
- [ ] New ESLint rules only in `frontend/tools/eslint/rules/` with a colocated test
- [ ] Phase 8 statuses updated when a feature lands

## 15. Live Preflight

- [ ] `pnpm --filter anypay-backend preflight` passes: CoinGecko, both Helius RPCs and Jupiter reachable with the keys in `backend/.env` (read-only)
- [ ] Run it at the start of each build day and before recording the demo

## 16. Verification Checklist

- [ ] Toolchain matches (§4)
- [ ] Workspace installed; Prisma client generated
- [ ] Every account and key has an owner (§6)
- [ ] `backend/.env` complete; env validation passes (§7)
- [ ] `frontend/.env.local` complete; no secrets public (§8)
- [ ] Neon and Upstash reachable from staging (§9)
- [ ] `pnpm openapi:check` and `pnpm contract:check` both pass (§10)
- [ ] Dependency pins intact; no unapproved packages (§12)
- [ ] Gates pass on the unchanged starter (§14), run one at a time
- [ ] Preflight green (§15)
- [ ] Team has read today's row in [Phase 8](phase-8-implementation-roadmap.md)

**Resolved (5 Dec):** the browser never holds an RPC URL. Wallet-adapter reads go through the backend RPC proxy (`POST /api/rpc/{network}`, method allow-list), and signed transactions are broadcast by the backend ([Phase 7 §17](phase-7-frontend-architecture.md), [Phase 7b §4](phase-7b-backend-architecture.md)).

Next: [IMPLEMENTATION_PROMPT](IMPLEMENTATION_PROMPT.md) · Overview: [README](README.md) · Start: [START_HERE](START_HERE.md)

*Version v1.0 · 5 Dec 2026.*
