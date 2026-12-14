# Phase 8 — Implementation Roadmap

AnyPay Design OS · Version 1.0 · Generated 2026-12-12

Previous: [Phase 7 — Frontend Architecture](phase-7-frontend-architecture.md) · Next: [Phase 9 — QA Checklist](phase-9-qa-checklist.md)

The roadmap schedules everything Phases 1–7 specify and records each item's build status. Status lives here and nowhere else (Critical Rules › Scope Preservation). A feature with no implementation is **Specified** or **Scheduled**, never absent.

**Baseline on 2026-12-12.** `app/` holds only `layout.tsx` after the UI restart (commit `f58f4cc`). `lib/` is intact: the pay flow state machines, money, wallet, receipt and session logic, 21 hooks and 5 Server Actions, with tests. So every page is unbuilt, while the logic behind F3–F6 and S1, S2, S4–S6 is already in place.

---

## Table of contents

1. Development phases
2. Priority order
3. Sprint breakdown
4. Milestones
5. Dependencies
6. Risk assessment
7. Technical debt prevention
8. Testing strategy
9. Deployment readiness
10. Per-feature build status
11. Assumptions

---

## 1. Development phases

| # | Phase | Contents | Owner (pagecraft "Who does the work") |
| --- | --- | --- | --- |
| D0 | Shared setup | Brief, tokens, scale classes, globals, root and route-group layouts, providers, primitives, shared patterns and marks, chrome, verify harness; `SITE_NAME`/`SITE_DESCRIPTION` corrected from the starter's "App"; route constants (Phase 7 §8) | Coordinating session |
| D1 | Merchant path | P01 (F1, F2), hooks `use-fx`, `use-invoice-limits`, `use-health`, `use-create-invoice`, `use-share-links` | Worker |
| D2 | Buyer path, one token | P02 single-token (F3, S1, S2), `use-token-cost`, `use-blink-action` | Worker |
| D3 | Proof | P03 (F6), P12, P13 | Worker |
| D4 | Dust plan and preview | P02 dust plan (F4), P04 (F5), `use-preview-plan` | Worker |
| D5 | Accounts | P05, P06, P07, P08 (S4–S6), `use-theme` | Worker |
| D6 | Admin | P09, P10, P11 (S7), `use-update-user`, `use-delete-user`, Server Actions `update-user`, `delete-user`; chart library via `stackcraft` | Worker |
| D7 | Quality and submission | Phase 9 checks, fresh-browser run, README screenshots, demo video, deploy, submit | Coordinating session |

Each page is built per the Visual Design Hand-off ([IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md)): a visual concept through the repo's UI skills, the owner's approval, then the build, then review of the rendered page.

## 2. Priority order

Ordered by the judging criteria (Phase 1 §1) and the Definition of Done (`TEAM_BRIEFING.md` §12): create a ₦ invoice → preview a real mainnet wallet → pay on devnet → server-verified receipt.

1. D0 Shared setup (everything else depends on it)
2. D1 Merchant path
3. D2 Buyer path, one token
4. D3 Proof
5. D4 Dust plan and preview (the preview is in the Definition of Done; the dust plan is a differentiator)
6. D7 Quality and submission (the submission must not wait for D5/D6)
7. D5 Accounts
8. D6 Admin

D5 and D6 sit after D7's submission-critical items because no judging criterion depends on them. They stay **Scheduled**, not deferred: deferring needs the owner's instruction (§6 R6).

## 3. Sprint breakdown

Time left: 2026-12-12 to the hard deadline 2026-12-15 23:59:59 UTC (`V-C1`). Sprints are half-days.

| Sprint | Window (UTC) | Phases | Pages and flows | Exit check |
| --- | --- | --- | --- | --- |
| SP1 | 12 Dec | D0 | Layouts for `(public)`, `(auth)`, `(dashboard)`; providers; X-S1–X-S3; primitives the P01/P02 concepts need | Type-check and scoped lint pass; root layout renders P12 |
| SP2 | 13 Dec AM | D1 | P01 (F1, F2) | Invoice created on devnet from the live backend; share targets work |
| SP3 | 13 Dec PM | D2 | P02 single token (F3, S1, S2) | Devnet payment from Phantom and Solflare reaches `PAID` |
| SP4 | 14 Dec AM | D3, D4 | P03, P12, P13, P02 dust plan (F4), P04 (F5) | Receipt renders server-side; preview of the sample wallet shows safety for the 10 most valuable tokens |
| SP5 | 14 Dec PM | D7 (submission-critical), D5 | Phase 9 critical items; README screenshots; P05–P08 | Fresh-browser Definition of Done run passes |
| SP6 | 15 Dec | D6, D7 | P09–P11; demo video; deploy; submit before 23:59 UTC | Submitted once |

## 4. Milestones

| ID | Milestone | Target | Evidence |
| --- | --- | --- | --- |
| M1 | Shared layers landed | 12 Dec | Layer report table (pagecraft Workflow step 6) |
| M2 | First real invoice | 13 Dec AM | A devnet `PaymentIntent` created from P01 |
| M3 | First verified payment | 13 Dec PM | `PAID` via P02, receipt id |
| M4 | Definition of Done | 14 Dec PM | Fresh-browser run on the live URLs, recorded |
| M5 | Submitted | 15 Dec, before 23:59:59 UTC | Superteam Earn confirmation |

## 5. Dependencies

| Item | Depends on | Kind |
| --- | --- | --- |
| Every page | D0 shared layers | Internal |
| P01 mainnet option | `GET /api/health` `liveEnabled` | Backend config |
| P02 | `use-health` (mainnet open), wallet provider, `lib/contract` in sync | Internal |
| P02 Blink (P02-S9) | Decision on which domain serves `/api/actions` and `actions.json` (Phase 3 IA-A4) | Owner decision |
| P02 fee cover | Backend `SPONSOR_ENABLED` and relayer funds | Backend config |
| P04 | Backend CoinGecko Analyst key (wallet balances are Analyst+ only) | External |
| P08-S2, C39 | `POST /api/users/me/password` (Phase 1 A4) | **No endpoint** |
| P09-S3 | Search, role/status filters and total on `GET /api/users` (Phase 3 IA-A3) | **No endpoint** |
| P11 trend | Chart library chosen via `stackcraft` (or the data table alone) | Owner approval |
| `next/image` for token logos | `remotePatterns` hosts confirmed (Phase 7 FA-A5) | To verify |
| Any backend DTO change | `pnpm contract` then `pnpm contract:check` | Process |

## 6. Risk assessment

| ID | Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- | --- |
| R1 | Three days for 13 pages | High | High | Build in priority order; submission-critical work ends 14 Dec PM |
| R2 | Visual concept approvals stall builds | Medium | High | One concept round per page; the owner answers in `docs/owner-decisions.md` order; shared layers first so pages reuse them |
| R3 | Jupiter or CoinGecko rate limits during judging | Medium | High | Backend caches; frontend never polls faster than 2 s; `RATE_LIMITED` with `retryAfter` is a designed state |
| R4 | Wallet behaviour differs (Phantom vs Solflare, mobile in-app browser) | Medium | High | Test both wallets on desktop and mobile in SP3 |
| R5 | Blink not demonstrable externally (dial.to paused, `V-C7`) | Certain | Low | Render the Blink on P02 from `GET /api/actions/pay/{id}` |
| R6 | D5/D6 not finished by the deadline | Medium | Low (not judged) | Stay Scheduled; if SP5 slips past 14 Dec 18:00 UTC, ask the owner whether to defer P09–P11 (revisit trigger: after submission) |
| R7 | Contract drift while building | Medium | Medium | `pnpm contract:check` in the batch-commit gate |
| R8 | Copying the Builder Kit recipe by accident | Low | Disqualifying | The scan stays a step inside the payment flow (Phase 1 §5); no recipe code |
| R9 | Mocked data slipping into a screenshot or demo | Low | Disqualifying | No seed prices anywhere; screenshots from the live backend |
| R10 | Heavy jobs colliding with other sessions | Medium | Medium | The global one-at-a-time rule; scoped checks per session |

## 7. Technical debt prevention

- **Contract only.** Request shapes and endpoints come from `@/lib/contract`; `lib/api-routes.ts` holds only R1, R2 and the No-endpoint password path.
- **One source of truth.** Copy and constants used twice go to `lib/<feature>/constants.ts` (project rule 1); lint enforces file shape, imports and data access (`tools/eslint/rules/`).
- **Logic stays in `lib/`.** Pages compose existing state machines (`lib/pay/flow.ts`, `lib/pay/pay-batch.ts`); a new transition goes into `lib/` with a test, never into a component.
- **Layers, not one-offs.** A pattern used twice leaves the page that made it (pagecraft); a recurring tell is fixed upstream.
- **Dependencies through `stackcraft`.** Every new package is ranked, recorded in `docs/stack.md` and approved before install.
- **No-endpoint needs are visible.** Each one stays in this roadmap as **Specified** with what it waits on, never stubbed with invented data.

## 8. Testing strategy

| Level | Tool | Scope | When |
| --- | --- | --- | --- |
| Unit | Vitest (installed) | `lib/` pure logic: money, flow, batch, countdown, picker, errors, schemas | Every change, `vitest related <files> --run` |
| Component | Vitest + a DOM testing library (to choose via `stackcraft`) | Section behaviour per Phase 5 states | Per section |
| Accessibility | axe-core injected into the headless page (pagecraft Verify; not installed) | Every page at 390, 768, 1440, light and dark | Per page |
| Performance | `PerformanceObserver` in the headless page | LCP < 2.5 s, CLS < 0.1, INP < 200 ms (Phase 7 §18) | Per page |
| End to end | Runner to choose via `stackcraft` | The Definition of Done path on devnet; Phase 9 scenarios | SP5 |
| Manual | Fresh browser, Phantom and Solflare, desktop and phone | F1 → F5 → F3 → F6 | SP5, before submit |

Heavy runs follow the one-at-a-time rule; only the batch-commit session runs the full gate (`pnpm type-check`, `pnpm lint`, `pnpm test`, `pnpm contract:check`).

## 9. Deployment readiness

- Frontend on Vercel from `staging`; backend separately (`TEAM_BRIEFING.md` §10).
- `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL` set per environment; no secret in any `NEXT_PUBLIC_*` variable.
- `robots.txt` and the sitemap per Phase 3 §11.
- `pnpm contract:check` passes against the deployed backend's `openapi.json`.
- Fresh-browser Definition of Done run on the live URLs passes.
- Attribution present on P01, P02, P03, P04 (`V-BR17`).
- No keys in git history (`TEAM_BRIEFING.md` §13).

## 10. Per-feature build status

Status vocabulary: **Specified**, **Scheduled**, **In progress**, **Built**, **Verified**, **Deferred**. "Sprint" names where a Scheduled item lands.

### 10.1 Flows

| ID | Flow | Status | Sprint | Note |
| --- | --- | --- | --- | --- |
| F1 | Create an invoice | Scheduled | SP2 | Hooks to add |
| F2 | Share an invoice | Scheduled | SP2 | `use-share-links` to add |
| F3 | Pay with one token | In progress | SP3 | `lib/pay/flow.ts`, `use-pay-flow`, `use-quote`, `use-submit`, `use-scan` exist; no page |
| F4 | Dust plan | In progress | SP4 | `lib/pay/pay-batch.ts`, `use-plan`, `use-quote-batch`, `use-pay-batch` exist; no page |
| F5 | Wallet preview | In progress | SP4 | `use-preview-scan`, `use-preview-safety`, `lib/pay/safety-queue.ts` exist; `use-preview-plan` to add |
| F6 | Receipt | In progress | SP4 | `lib/receipt/server.ts`, `lib/receipt/remaining.ts` exist; no page |
| H1–H5 | Role homes | Scheduled | SP2–SP6 | Follow their pages |
| S1 | Wallet connect and network | In progress | SP3 | `lib/wallet/*`, `use-wallet-connect` exist |
| S2 | Token safety detail | In progress | SP3 | `use-token-safety` exists; `use-token-cost` to add |
| S3 | Live FX and limits | Scheduled | SP2 | |
| S4 | Register | In progress | SP5 | `use-register` exists; R2 handler to add |
| S5 | Sign in and out | In progress | SP5 | `sign-in.ts`, `sign-out.ts`, `use-login`, `use-logout` exist; R1 handler to add |
| S6 | Edit profile | In progress | SP5 | `update-profile.ts` exists; password part Specified (A4) |
| S7 | Admin users and stats | In progress | SP6 | `create-user.ts` exists |
| S8 | Server status | Scheduled | SP2 | `use-health` to add |
| S9 | Not-found, error, offline | Scheduled | SP1/SP4 | `lib/network.ts`, `lib/site/constants.ts` exist |

### 10.2 Pages

| ID | Page | Status | Sprint |
| --- | --- | --- | --- |
| P01 | Invoice creation | Scheduled | SP2 |
| P02 | Checkout | Scheduled | SP3 (one token), SP4 (dust plan) |
| P03 | Receipt | Scheduled | SP4 |
| P04 | Wallet preview | Scheduled | SP4 |
| P05 | Sign in | Scheduled | SP5 |
| P06 | Register | Scheduled | SP5 |
| P07 | Dashboard entry | Scheduled | SP5 |
| P08 | Profile and settings | Scheduled | SP5 |
| P09 | Users | Scheduled | SP6 |
| P10 | User detail | Scheduled | SP6 |
| P11 | Sign-up stats | Scheduled | SP6 |
| P12 | Not found | Scheduled | SP1 |
| P13 | Server error | Scheduled | SP1 |
| R1 | `/api/session` handler | Scheduled | SP5 |
| R2 | `/api/register` handler | Scheduled | SP5 |

### 10.3 Sections

| ID | Section | Status | Sprint |
| --- | --- | --- | --- |
| P01-S1 | Product promise | Scheduled | SP2 |
| P01-S2 | Network availability | Scheduled | SP2 |
| P01-S3 | Invoice details | Scheduled | SP2 |
| P01-S4 | Live rate and limits | Scheduled | SP2 |
| P01-S5 | Share targets | Scheduled | SP2 |
| P02-S1 | Bill | Scheduled | SP3 |
| P02-S2 | Payment progress | Scheduled | SP3 |
| P02-S3 | Wallet connection | Scheduled | SP3 |
| P02-S4 | Token choice | Scheduled | SP3 |
| P02-S5 | Safety detail | Scheduled | SP3 |
| P02-S6 | Dust plan | Scheduled | SP4 |
| P02-S7 | Price hold | Scheduled | SP3 |
| P02-S8 | Approve and send | Scheduled | SP3 |
| P02-S9 | Share and Blink | Scheduled | SP3 |
| P02-S10 | Test money help | Scheduled | SP3 |
| P03-S1 | Verification outcome | Scheduled | SP4 |
| P03-S2 | Amounts | Scheduled | SP4 |
| P03-S3 | Payments | Scheduled | SP4 |
| P03-S4 | Keep and share | Scheduled | SP4 |
| P03-S5 | Not-yet-paid routing | Scheduled | SP4 |
| P04-S1 | Address entry | Scheduled | SP4 |
| P04-S2 | Holdings | Scheduled | SP4 |
| P04-S3 | Safety checks | Scheduled | SP4 |
| P04-S4 | Plan trial | Scheduled | SP4 |
| P05-S1 | Sign-in | Scheduled | SP5 |
| P06-S1 | Registration | Scheduled | SP5 |
| P08-S1 | Profile details | Scheduled | SP5 |
| P08-S2 | Password | **Specified** | Waits on `POST /api/users/me/password` (Phase 1 A4) |
| P08-S3 | Appearance | Scheduled | SP5 |
| P08-S4 | Session | Scheduled | SP5 |
| P09-S1 | User list | Scheduled | SP6 |
| P09-S2 | Create user | Scheduled | SP6 |
| P09-S3 | Find and narrow | **Specified** | Waits on search, filters and total on `GET /api/users` (Phase 3 IA-A3) |
| P10-S1 | User record | Scheduled | SP6 |
| P10-S2 | Role and status | Scheduled | SP6 |
| P10-S3 | Delete user | Scheduled | SP6 |
| P11-S1 | Period | Scheduled | SP6 |
| P11-S2 | Period total | Scheduled | SP6 |
| P11-S3 | Trend | Scheduled | SP6 |
| P12-S1 | Not-found recovery | Scheduled | SP1 |
| P13-S1 | Error recovery | Scheduled | SP1 |
| X-S1 | Data attribution | Scheduled | SP1 |
| X-S2 | Connection status | Scheduled | SP1 |
| X-S3 | Live announcements | In progress | SP1 (`lib/announce.ts` exists) |

### 10.4 Interaction contracts

| ID | Contract | Status | Sprint |
| --- | --- | --- | --- |
| C01 | Currency choice | Scheduled | SP2 |
| C02 | Amount entry | Scheduled | SP2 |
| C03 | Wallet address entry | Scheduled | SP2 |
| C04 | Note entry | Scheduled | SP2 |
| C05 | Network choice | Scheduled | SP2 |
| C06 | Live rate indication | Scheduled | SP2 |
| C07 | Create invoice | Scheduled | SP2 |
| C08 | Share target | Scheduled | SP2 |
| C09 | Copy to clipboard | Scheduled | SP1 |
| C10 | External link | Scheduled | SP1 |
| C11 | Error recovery action | In progress | SP3 (`PAY_ERROR_ACTION`, `ACTION_LABEL` exist) |
| C12 | Wallet chooser | In progress | SP3 (`lib/wallet/*` exists) |
| C13 | Wallet account control | Scheduled | SP3 |
| C14 | Token option choice | In progress | SP3 (`lib/pay/picker.ts` exists) |
| C15 | Safety detail disclosure | Scheduled | SP3 |
| C16 | Risky token confirmation | Scheduled | SP3 |
| C17 | Dust plan request and acceptance | Scheduled | SP4 |
| C18 | Fee cover toggle | Scheduled | SP3 |
| C19 | Price hold (quote and countdown) | In progress | SP3 (`lib/pay/countdown.ts`, `use-countdown` exist) |
| C20 | Approve and pay | In progress | SP3 (`lib/pay/signing.ts` exists) |
| C21 | Leg progress | In progress | SP4 (`lib/pay/batch.ts` exists) |
| C22 | Pay the rest | Scheduled | SP3 |
| C23 | Payment status watcher | In progress | SP3 (`use-payment-status` exists) |
| C24 | Blink action | Scheduled | SP3 |
| C25 | Open in wallet app | In progress | SP3 (`lib/wallet/links.ts` exists) |
| C26 | Test money links | Scheduled | SP3 |
| C27 | Retry-after countdown | Scheduled | SP3 |
| C28 | Preview from checkout | Scheduled | SP4 |
| C29 | Preview address entry | Scheduled | SP4 |
| C30 | Sample wallet | Scheduled | SP4 |
| C31 | Holdings list | Scheduled | SP4 |
| C32 | Safety checks queue | In progress | SP4 (`lib/pay/safety-queue.ts` exists) |
| C33 | Plan trial | Scheduled | SP4 |
| C34 | Receipt payments ledger | Scheduled | SP4 |
| C35 | Print receipt | Scheduled | SP4 |
| C36 | Sign-in form | Scheduled | SP5 |
| C37 | Registration form | Scheduled | SP5 |
| C38 | Profile form | Scheduled | SP5 |
| C39 | Password change form | **Specified** | Waits on `POST /api/users/me/password` (Phase 1 A4) |
| C40 | Theme choice | Scheduled | SP5 |
| C41 | Users pagination | Scheduled | SP6 |
| C42 | Create user | Scheduled | SP6 |
| C43 | Role and status change | Scheduled | SP6 |
| C44 | Delete user | Scheduled | SP6 |
| C45 | Live announcer | In progress | SP1 (`lib/announce.ts` exists) |
| C46 | Connection notice | Scheduled | SP1 |
| C47 | Skip link | Scheduled | SP1 |
| C48 | Data attribution link | Scheduled | SP1 |
| C49 | Stats period choice | Scheduled | SP6 |
| C50 | Sign out | Scheduled | SP5 |

### 10.5 No-endpoint needs

| ID | Need | Status | Waits on |
| --- | --- | --- | --- |
| A1 | Merchant invoice history | Specified | Invoice ownership + `GET /api/invoices` for a user |
| A2 | Paid-invoice notifications | Specified | Notification or webhook endpoint |
| A3 | Messages | Specified | Not planned by the backend |
| A4 | Change password with current password | Specified | `POST /api/users/me/password` |
| A5 | Invoice and payment KPI dashboard | Specified | Stats endpoints for intents and payments |
| A6 | Cancel an invoice | Specified | Cancel endpoint + ownership |
| IA-A3 | User search, filters, total | Specified | Query params + `total` on `GET /api/users` |

**Deferred:** none. **Removed:** none.

## 11. Assumptions

| ID | Assumption |
| --- | --- |
| RM-A1 | Half-day sprints assume one coordinating session plus page workers in parallel (pagecraft "Who does the work") |
| RM-A2 | "In progress" means logic in `lib/` exists and is tested while the page that uses it is not built |
| RM-A3 | Today's date is 2026-12-12; the internal ship target of 11 Dec has passed, so the hard deadline governs |
