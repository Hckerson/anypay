# SETUP-CHECKLIST — Getting ready to build AnyPay

AnyPay Design OS · Version 1.0 · 2026-12-12

Start: [START_HERE.md](START_HERE.md) · Overview: [README.md](README.md) · Index: [DESIGN-OS-COMPLETE.md](DESIGN-OS-COMPLETE.md) · Build guide: [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md)

A step-by-step walkthrough to get a build session ready. AnyPay is a **host repo**, not a greenfield project: nothing here creates a new app. Every step verifies or completes the setup that already exists in `frontend/`, against [Phase 7 — Frontend Architecture](phase-7-frontend-architecture.md).

Tick each box in order. If a check fails, stop and fix it before moving on.

---

## Table of contents

1. Pre-implementation prerequisites
2. Environment setup
3. Project initialization (verify the existing setup)
4. Backend and contract
5. Folder structure
6. Dependencies
7. Testing setup
8. Developer workflow setup
9. Machine etiquette (heavy jobs)
10. Verification checklist

---

## 1. Pre-implementation prerequisites

### 1.1 Read these phases first

- [ ] [Phase 1 — Product Vision](phase-1-product-vision.md): personas (`V-R1`–`V-R5`), business rules (`V-BR1`–`V-BR21`), principles, non-goals, and the **No endpoint** assumptions (A1–A8).
- [ ] [Phase 3 — Information Architecture](phase-3-information-architecture.md): the page registry (P01–P13, R1–R2), permissions, empty and fallback routes.
- [ ] [Phase 7 — Frontend Architecture](phase-7-frontend-architecture.md): folders, routes, layouts, providers, hooks, API organization.

Then, before building any one page, read its entries in:

- [ ] [Phase 2 — Experience Maps](phase-2-experience-maps.md) (the flows it serves, F/H/S IDs, and the error catalogue E-xxx)
- [ ] [Phase 4 — Page Blueprints](phase-4-page-blueprints.md) (the page)
- [ ] [Phase 5 — Section Blueprints](phase-5-section-blueprints.md) (its sections)
- [ ] [Phase 6 — Interaction Contracts](phase-6-interaction-contracts.md) (its contracts C01–C50)
- [ ] [Phase 8 — Implementation Roadmap](phase-8-implementation-roadmap.md) (its sprint and status)
- [ ] [Phase 9 — QA Checklist](phase-9-qa-checklist.md) (the Q-items it must pass)

### 1.2 Understand these concepts

- [ ] **Personas.** Merchant and buyer need no account; the evaluator previews a real mainnet wallet read-only; account holder and admin sign in.
- [ ] **The backend decides money and status.** The frontend never prices, ranks, decides safety or decides "paid" (`V-BR1`).
- [ ] **Money is integer minor units** (`V-BR2`), formatted by `lib/money.ts` only.
- [ ] **Navigation is structure, not chrome.** Phase 3 says which pages exist and who reaches them; what any navigation shows is decided at build time.
- [ ] **Interaction contracts are behaviour.** States, keyboard, ARIA, validation, errors and copy rules. They never say how anything looks.
- [ ] **No visual prescription.** This design OS defines what each page does. The look is decided per page with the owner (see [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md), Visual Design Hand-off).
- [ ] **Scope preservation.** A feature that isn't built is a Phase 8 status, never a deletion.

### 1.3 Read the house rules

- [ ] `frontend/.claude/CLAUDE.md` (project rules, patterns, contract layer, before-commit).
- [ ] The `pagecraft` skill (`.claude/skills/pagecraft/SKILL.md`): layers, "Who does the work", "Owner questions are recorded".
- [ ] The `stackcraft` skill (`.claude/skills/stackcraft/SKILL.md`): how any dependency is chosen.
- [ ] `docs/TEAM_BRIEFING.md`: product intent, deadline, attribution and the Definition of Done (§12).
- [ ] `docs/stack.md`: what is installed and why.

---

## 2. Environment setup

### 2.1 Node and pnpm

`package.json` declares no `engines` field and the repo has no `.nvmrc`. The versions in use on the team machine on 2026-12-12:

| Tool | Version in use | Check |
| --- | --- | --- |
| Node.js | 22.24.0 | `node -v` |
| pnpm | 12.16.1 | `pnpm -v` |

- [ ] `node -v` prints 22.x or later.
- [ ] `pnpm -v` prints a version that can read `pnpm-lock.yaml` without rewriting it.

### 2.2 Editor

- [ ] Open the workspace `anypay.code-workspace` so `frontend/` and `backend/` are both available.
- [ ] Use the workspace TypeScript version.
- [ ] Prettier formats on save (`prettier` and `prettier-plugin-tailwindcss` are installed; `pnpm format` runs it across the repo).
- [ ] ESLint runs in the editor with the flat config `eslint.config.ts`, including the custom rules in `tools/eslint/rules/`.

### 2.3 Platform notes

- [ ] On the Mac (Intel, macOS Sequoia, zsh): BSD userland, so `sed -i ''`, no GNU flags.
- [ ] On Windows: PowerShell is the main shell; Git Bash takes POSIX syntax.

---

## 3. Project initialization (verify the existing setup)

Nothing is scaffolded. Verify each item instead.

- [ ] `pnpm install` from `frontend/` completes without changing `pnpm-lock.yaml`. Report any blocked build script or peer-range warning rather than silencing it.
- [ ] `next.config.ts` exists. Token logo hosts for `remotePatterns` are added when P02/P04 are built (Phase 7 FA-A5).
- [ ] `proxy.ts` exists (the Next.js 16 name for middleware) and gates `PROTECTED_ROUTE_PREFIXES`. Its redirect for signed-in visitors on `/auth/*` still goes to `/`; Phase 3 wants the role home (Phase 7 FA-A2), which is a build task in SP5.
- [ ] `app/layout.tsx` is the only file in `app/` (the UI restart on 2026-12-12). Every other route is **to add**.
- [ ] `tsconfig.json` has the `@/*` path alias that `@/lib/contract` and the other imports use.
- [ ] `styles/tokens.css` and `styles/globals.css` exist. Their values are filled by the shared-setup session (pagecraft "Setup before the first component"), not here.

### 3.1 Environment variables

Create or check `frontend/.env.local` (it is git-ignored; there is no `frontend/.env.example`, the README lists the two keys):

| Variable | Purpose | Local value |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend base URL (`API_BASE_URL`) | `http://localhost:5000` |
| `NEXT_PUBLIC_SITE_URL` | This site's URL (`SITE_URL`), for metadata, canonical URLs and share links | `http://localhost:3000` |

- [ ] Both set.
- [ ] No secret in any `NEXT_PUBLIC_*` variable. API keys live only in `backend/.env` (`TEAM_BRIEFING.md` §2).
- [ ] `JWT_PUBLIC_KEY` (server-only, read by `lib/utils/verify-session-token.ts`) is the public half of the key pair the backend signs session tokens with. Without it, P07–P11 can't verify a session.

---

## 4. Backend and contract

The frontend is written against the backend; it never invents what the backend does not serve.

- [ ] `../backend` exists and `backend/.env` is set up from `backend/.env.example` (CoinGecko, Helius RPCs, Jupiter, Postgres, Redis).
- [ ] Ask before starting the backend dev server (`pnpm start:dev` in `backend/`). It is a heavy job (section 9). If it is down when you need it, tell the owner and wait.
- [ ] `GET /api/health` answers with `status: ok`, `network` and `liveEnabled`.
- [ ] `pnpm contract` regenerates `lib/contract/` from `../backend/openapi.json`. Never edit `lib/contract/` by hand.
- [ ] `pnpm contract:check` passes, so `lib/contract/` matches the backend's `openapi.json`.
- [ ] After any backend DTO change: in `backend/`, `pnpm openapi`; then in `frontend/`, `pnpm contract`.
- [ ] The route keys the build needs exist in `lib/contract/routes.ts`: `invoicesCreate`, `invoicesLimits`, `fxTable`, `healthCheck`, `shareLinks`, `invoicesFindPublic`, `checkoutStatus`, `scanScan`, `tokensSafety`, `tokensCost`, `checkoutQuote`, `checkoutQuoteBatch`, `checkoutSubmit`, `planPlan`, `planPreview`, `scanPreview`, `receiptsFindOne`, `actionsPay`, `rpcForward`, `authLogin`, `authRegister`, `usersGetMe`, `usersUpdate`, `usersFindAll`, `usersFindOne`, `usersCreate`, `usersRemove`, `statsUsersTotal`, `statsUsersSeries`.

---

## 5. Folder structure

Match [Phase 7 §1](phase-7-frontend-architecture.md). Create folders only when the work that needs them starts, never as empty placeholders.

### 5.1 Exists today

- [ ] `app/layout.tsx`
- [ ] `lib/contract/`, `lib/actions/`, `lib/hooks/`
- [ ] `lib/pay/`, `lib/bill/`, `lib/receipt/`, `lib/wallet/`, `lib/settings/`, `lib/auth/`, `lib/dashboard/`, `lib/site/`, `lib/theme/`
- [ ] `lib/types/`, `lib/utils/`, `lib/validations/`
- [ ] `lib/api-client.ts`, `lib/api-server.ts`, `lib/api-routes.ts`, `lib/constants.ts`, `lib/money.ts`, `lib/server-clock.ts`, `lib/explorer.ts`, `lib/announce.ts`, `lib/network.ts`
- [ ] `proxy.ts`, `public/brand/` (attribution logos), `styles/`, `tools/`

### 5.2 To add (by sprint, Phase 8)

| Path | For | Sprint |
| --- | --- | --- |
| `app/not-found.tsx`, `app/error.tsx`, `app/global-error.tsx` | P12, P13 | SP1 |
| `app/(public)/layout.tsx`, `app/(auth)/layout.tsx`, `app/(dashboard)/layout.tsx` | Route-group layouts | SP1 |
| `components/providers/query-provider.tsx` | `QueryProvider` | SP1 |
| `components/ui/`, `components/brand/`, `components/patterns/`, `components/common/`, `components/chrome/` | Shared pagecraft layers | SP1 |
| `app/(public)/page.tsx`, `lib/invoice/`, `components/invoice/` | P01 | SP2 |
| `app/(public)/pay/[id]/layout.tsx`, `page.tsx`, `loading.tsx`, `app/(public)/pay/page.tsx` | P02 | SP3 |
| `components/providers/wallet-provider.tsx`, `components/pay/`, `components/bill/`, `components/wallet/` | P02 | SP3 |
| `app/(public)/receipt/[id]/page.tsx`, `loading.tsx`, `app/(public)/receipt/page.tsx`, `components/receipt/` | P03 | SP4 |
| `app/(public)/preview/page.tsx`, `components/preview/` | P04 | SP4 |
| `app/(auth)/auth/login/page.tsx`, `register/page.tsx`, `auth/page.tsx`, `components/auth/` | P05, P06 | SP5 |
| `app/api/session/route.ts`, `app/api/register/route.ts` | R1, R2 | SP5 |
| `app/(dashboard)/dashboard/page.tsx`, `settings/page.tsx`, `loading.tsx`, `components/settings/` | P07, P08 | SP5 |
| `app/(dashboard)/dashboard/(admin)/layout.tsx`, `users/page.tsx`, `users/[id]/page.tsx`, `stats/page.tsx` | P09–P11 | SP6 |
| `lib/users/`, `lib/stats/`, `components/users/`, `components/stats/` | P09–P11 | SP6 |
| `lib/actions/update-user.ts`, `lib/actions/delete-user.ts` | P10 | SP6 |
| `app/robots.ts`, `app/sitemap.ts` | Phase 3 §11 | SP5 |

---

## 6. Dependencies

### 6.1 Installed (no action)

`next` 16.5, `react`/`react-dom` 19.2, `@base-ui/react`, `@tanstack/react-query`, `zod`, `jose`, the Solana wallet adapter packages, `@solana/web3.js` v1 (pinned on purpose, `V-C2`), `qrcode.react`, `@hugeicons/react` and `@hugeicons/core-free-icons`, `motion`, `class-variance-authority`, `tailwind-merge`, `colorjs.io`, `server-only`. Dev: `vitest`, `fast-check`, `eslint` and `typescript-eslint`, `prettier`, `tailwindcss` 4, `ts-morph`.

- [ ] Each one has a row in `docs/stack.md` (`tools/stack/stack-record.test.ts` fails otherwise).

### 6.2 Not installed: choose before the work that needs it

Follow the Library Selection Policy: reuse first, otherwise rank on merit through the `stackcraft` skill, record in `docs/stack.md`, and **install only after the owner approves**. Never hand-edit `package.json`, and never run `pnpm add` for a package that hasn't been approved.

| Need | Used by | When |
| --- | --- | --- |
| Chart library (or none: the data table alone) | P11-S3 | SP6 |
| End-to-end runner | Phase 9 §18 scenarios | SP5 |
| Component test tooling (DOM testing library) | Section behaviour tests | When the first view test is written |
| Accessibility engine for automated tests | Phase 9 Q001 in CI | Optional; the build verify step injects axe-core into a headless page without installing it |

- [ ] None of these is installed before its stackcraft ranking is approved.

---

## 7. Testing setup

- [ ] `vitest` is configured (`pnpm test` runs `vitest run`; existing tests live beside their files, e.g. `lib/pay/flow.test.ts`).
- [ ] Path aliases resolve in tests (`@/lib/...`).
- [ ] Modules with `import "server-only"` are tested through their pure parts, or with the runner's handling for `server-only`.
- [ ] New `lib/` logic gets a colocated `.test.ts` (Phase 9 Q118).
- [ ] New ESLint rules go in `tools/eslint/rules/` with a colocated `.test.ts` and are registered in `eslint.config.ts`.
- [ ] Headless browser checks use `node ~/.claude/tools/headless.mjs <url> [--shot out.png] [--eval "js"] [--size WxH] [--wait ms]`. Never a visible browser window, and no MCP browser server.
- [ ] The shot folder is created before any screenshot (`/tmp` is wiped on restart).
- [ ] End-to-end and component testing wait on section 6.2.

---

## 8. Developer workflow setup

- [ ] **No git hooks run** (`prepare` unsets `core.hooksPath`). Checks are run by hand.
- [ ] **While working, scope every check to the files you touched:**
  - `pnpm type-check` (it can't be split by file)
  - `pnpm eslint <files>`
  - `pnpm vitest related <files> --run`
- [ ] **Only the session doing the batch commit runs the full gate:** `pnpm type-check`, `pnpm lint`, `pnpm test`, `pnpm contract:check`. Every other session stops at the scoped checks and says so in its report.
- [ ] Git is handled by the owner. Don't commit or push unless asked; if asked while on the default branch, branch first.
- [ ] UI questions put to the owner are logged in `docs/owner-decisions.md` (pagecraft "Owner questions are recorded"). The file doesn't exist yet; the first UI question creates it.
- [ ] Phase 8 statuses are updated when a page, section or contract changes state.

---

## 9. Machine etiquette (heavy jobs)

Several agent sessions share this machine. Heavy jobs: `tsc --noEmit`, `vitest`/`jest`/end-to-end runs, `next build`, a whole-project `eslint`, Playwright/Puppeteer/headless Chrome, `docker compose up`/`build`, and starting a dev server.

Before starting one:

- [ ] Check for running heavy jobs:
  `pgrep -fl 'tsc --noEmit|vitest|jest|next build|eslint|Blender --background|playwright|puppeteer|headless|shoot\.mjs|docker.compose (up|build)' | grep -vE 'pgrep|Code Helper|copilot|@playwright/mcp'`
- [ ] Check headroom: `uptime; memory_pressure | tail -1`.
- [ ] If a heavy job is running, the 1-minute load is above 32, or memory free is below 20%: don't start. Say what is running and which session owns it, then wait (a Monitor or an `until` loop) and check again.
- [ ] Run heavy jobs one at a time, never in parallel.
- [ ] Ask before starting a dev server. Stop every dev server and close every headless browser you started; afterwards `pgrep -f -- --headless=new` prints nothing.

---

## 10. Verification checklist

Everything ready when every box is ticked:

- [ ] Node and pnpm versions confirmed (2.1).
- [ ] `pnpm install` clean; lockfile unchanged (3).
- [ ] `.env.local` has `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SITE_URL`; no secrets in public variables (3.1).
- [ ] Backend reachable; `GET /api/health` answers (4).
- [ ] `pnpm contract:check` passes (4).
- [ ] Existing folders confirmed; "to add" folders known by sprint (5).
- [ ] Every installed package has a `docs/stack.md` row; nothing unapproved queued for install (6).
- [ ] `pnpm vitest related lib/money.ts --run` passes as a smoke test, after the heavy-job check (7, 9).
- [ ] `pnpm type-check` passes on the current tree, after the heavy-job check.
- [ ] You know your role: the coordinating session builds shared layers; a worker builds one page (pagecraft "Who does the work").
- [ ] You have read Phases 1, 3 and 7, and the page you're about to build in Phases 2, 4, 5, 6, 8 and 9.
- [ ] Next: open [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md).

---

Related: [START_HERE.md](START_HERE.md) · [README.md](README.md) · [DESIGN-OS-COMPLETE.md](DESIGN-OS-COMPLETE.md) · [ARTIFACT_INDEX.md](ARTIFACT_INDEX.md) · Phases [1](phase-1-product-vision.md) · [2](phase-2-experience-maps.md) · [3](phase-3-information-architecture.md) · [4](phase-4-page-blueprints.md) · [5](phase-5-section-blueprints.md) · [6](phase-6-interaction-contracts.md) · [7](phase-7-frontend-architecture.md) · [8](phase-8-implementation-roadmap.md) · [9](phase-9-qa-checklist.md)
