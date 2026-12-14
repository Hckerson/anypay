# IMPLEMENTATION_PROMPT — Build AnyPay from the Design OS

AnyPay Design OS · Version 1.0 · 2026-12-12

Start: [START_HERE.md](START_HERE.md) · Overview: [README.md](README.md) · Index: [DESIGN-OS-COMPLETE.md](DESIGN-OS-COMPLETE.md) · Detail index: [ARTIFACT_INDEX.md](ARTIFACT_INDEX.md) · Setup: [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md)

This is a self-contained prompt for the sessions that build the AnyPay frontend. Paste it at the start of a build session, or point the session at this file. It turns Phases 1–9 into engineering action items. Where it summarises a phase, the phase file is the authority. Where a phase and the backend disagree, the backend wins and the phase is corrected.

---

## Table of contents

1. Overview
2. Required reading (Phases 1–6)
3. Visual Design Hand-off
4. Roles, skills and session rules
5. Phase 7 implementation: architecture
6. Phase 8 implementation: sprints
7. Phase 9 implementation: QA checklist
8. Code patterns and standards
9. Testing strategy
10. Pre-merge checklist
11. Deployment readiness
12. Scope preservation and status updates
13. Where to look

---

## 1. Overview

### 1.1 What this prompt does

It tells a build session what to build, in what order, against which contract, and how to prove each piece is done. It does **not** say how anything looks. The look of every page is decided when that page is built, with the owner (section 3).

### 1.2 What you are building

AnyPay turns a fiat-priced invoice (NGN, USD, EUR, GBP) into a checkout that accepts any priced Solana token and settles in USDC. The server verifies the payment on-chain and issues a permanent receipt. It is a consumer product judged in the Long Tail hackathon's Consumer Apps track, so the test is: could someone new to crypto use it without help? ([Phase 1](phase-1-product-vision.md) §1–§2.)

| Scope | Count | Source |
| --- | --- | --- |
| Pages | 13 (P01–P13) plus 2 frontend route handlers (R1, R2) | [Phase 3](phase-3-information-architecture.md) §1 |
| Flows | F1–F6 primary, H1–H5 role homes, S1–S9 supporting | [Phase 2](phase-2-experience-maps.md) |
| Sections | 44 | [Phase 5](phase-5-section-blueprints.md) |
| Interaction contracts | 50 (C01–C50) | [Phase 6](phase-6-interaction-contracts.md) |
| QA items | 160 (Q001–Q160) | [Phase 9](phase-9-qa-checklist.md) |
| Sprints | 6 half-day sprints, SP1–SP6 | [Phase 8](phase-8-implementation-roadmap.md) §3 |
| Hard deadline | 15 Dec 2026, 23:59:59 UTC | `docs/TEAM_BRIEFING.md` §1 |

### 1.3 Starting state (2026-12-12)

- `app/` holds only `app/layout.tsx` after the UI restart. Every page is unbuilt.
- `lib/` is intact: the pay-flow state machines (`lib/pay/flow.ts`, `lib/pay/pay-batch.ts`), money, wallet, receipt and session logic, 21 hooks in `lib/hooks/`, and 5 Server Actions in `lib/actions/`, all with tests.
- `components/` does not exist yet.
- Logic first, views second: pages compose what `lib/` already does.

### 1.4 How to use this prompt

1. Finish [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md).
2. Find your role in section 4: coordinating session or page worker.
3. Take the next item in section 6 that your role owns.
4. For that item, read its entries in Phases 2, 4, 5 and 6 (section 13 has the lookup table).
5. Run the visual concept, then get approval (section 3).
6. Build to the patterns in section 8.
7. Pass the scoped checks and the page's Phase 9 items (section 7).
8. Update Phase 8 statuses (section 12) and report.

---

## 2. Required reading (Phases 1–6)

Read these before writing code. They are the specification; this prompt only points into them.

| Phase | Read for | Must know before coding |
| --- | --- | --- |
| [Phase 1 — Product Vision](phase-1-product-vision.md) | Personas, business rules, principles, non-goals, No-endpoint assumptions | `V-BR1`: the backend decides price, ranking, safety and "paid". `V-BR2`: money is integer minor units. `V-BR17`: attribution with every market datum. `V-BR19`: no silent fallback to stale or mock data. Principles 1–10. A1–A8 |
| [Phase 2 — Experience Maps](phase-2-experience-maps.md) | Every journey, its failures and recoveries, the error catalogue | F3 (one token) end to end; the E-xxx catalogue (§4); the status lifecycle (§5) |
| [Phase 3 — Information Architecture](phase-3-information-architecture.md) | Page registry, permissions, labels, cross-links, empty and fallback routes | §1 registry, §5 permissions, §7 labelling ("bill" for buyers, "invoice" for merchants, no jargon), §13–§14 |
| [Phase 4 — Page Blueprints](phase-4-page-blueprints.md) | Per page: tasks, required data with endpoints, states, dependencies | The page you're building, plus its loading, empty, error and success states |
| [Phase 5 — Section Blueprints](phase-5-section-blueprints.md) | Per section: responsibilities, data, interaction model, accessibility, states | Each section of your page; the state-coverage matrix at the end |
| [Phase 6 — Interaction Contracts](phase-6-interaction-contracts.md) | Per interactive element: states, keyboard, ARIA, validation, errors, copy rules; message rules; status label rules | Every contract your sections use |

Phases 7–9 are implemented in sections 5–7 of this prompt.

---

## 3. Visual Design Hand-off

This design OS defines what each page must do, not how it looks. The look of each page is decided when it is built: before coding a page, run a visual concept for it with the repo's UI skills, present it to the owner, and build only after approval. Review the rendered page before marking it Built.

How that works in this repo:

- **The `pagecraft` skill** (`.claude/skills/pagecraft/SKILL.md`) owns every UI layer: token, scale class, primitive, brand, pattern, mark, row, list or modal, section, console, page, chrome, portal layout and root layout. Every piece of UI lands in one layer and meets that layer's Baseline. Follow its Workflow: classify, load the layer files, research through the `ui-sources` agent, present the dossier to the owner, build, verify, report.
- **No look is decided in advance**, and the owner is never asked for design inputs. Look values are sourced at build time (pagecraft "Look values").
- **Owner questions are recorded.** Every UI question put to the owner goes in `docs/owner-decisions.md`, one append-only row per question: date, session, the question as asked, the options (recommended marked), the answer in the owner's words, and where it was applied. Write the row when the answer arrives, before acting on it. The file is created by the first UI question.
- **Review the rendered page.** Screenshots at 390, 768 and 1440, light and dark, with reduced motion on, taken headless (`node ~/.claude/tools/headless.mjs`). The owner reviews before the page moves to **Built**.

Nothing in Phases 1–9 or in this prompt is a layout, a component list or a screen inventory. If you find yourself reading one as such, the phase is wrong. Flag it instead of building it.

---

## 4. Roles, skills and session rules

### 4.1 Who does the work (pagecraft)

| Role | Owns | Does not own |
| --- | --- | --- |
| **Coordinating session** (and its subagents) | Everything more than one page uses: the brief, tokens and scale classes, globals, root and route-group layouts, providers, primitives, brand, shared patterns and marks, chrome, the verify harness, every `ui-sources` and `stackcraft` research run behind them. Also D7: QA, README screenshots, demo, deploy | Page-specific rows, lists, sections, page files |
| **Page worker** (a conversation the owner opens) | One page: its rows, lists, sections, page file and data hooks, built on the shared layers once they land | Shared layers. A worker that finds a shared need reports it to the coordinator instead of building it |

### 4.2 Skills

| Skill | Use it for | Never |
| --- | --- | --- |
| `pagecraft` | All UI: layers, Baselines, workflow, verify, report | Copying a look from a reference product |
| `stackcraft` | Any library, tool, service or provider: rank two to four candidates on merit with sources, list paid beside free, record in `docs/stack.md` | Installing before the owner approves |
| `auditcraft` | Page-by-page audit, **only when the owner asks for one** and once the build is complete | Running it unasked |

### 4.3 Session rules

- Follow `frontend/.claude/CLAUDE.md`: no hardcoding, one source of truth (`lib/constants.ts`, `lib/<feature>/constants.ts`); match the existing architecture and say why before deviating; never delete a feature because it isn't built.
- Heavy jobs one at a time across all sessions. Check `pgrep` and headroom first (SETUP-CHECKLIST §9). Ask before starting any dev server.
- Git is the owner's. Don't commit or push unless asked.
- Status answers are one table: item, state (✅/❌), who it waits on, link.

---

## 5. Phase 7 implementation: architecture

Authority: [Phase 7 — Frontend Architecture](phase-7-frontend-architecture.md).

### 5.1 Folder structure (exact paths)

```text
frontend/
├── app/
│   ├── layout.tsx                         root layout (exists)
│   ├── not-found.tsx                      P12
│   ├── error.tsx  global-error.tsx        P13
│   ├── robots.ts  sitemap.ts              Phase 3 §11
│   ├── (public)/                          P01–P04
│   ├── (auth)/                            P05–P06
│   ├── (dashboard)/                       P07–P11
│   └── api/session/  api/register/        R1, R2
├── components/
│   ├── ui/          layer 3 primitives (Base UI via the shadcn CLI, base "base")
│   ├── brand/       layer 4 (attribution marks)
│   ├── patterns/    layer 5
│   ├── common/      layer 6 marks (status, safety, network)
│   ├── chrome/      layer 12
│   ├── providers/   query-provider.tsx, wallet-provider.tsx
│   └── invoice/ pay/ bill/ receipt/ wallet/ preview/ auth/ settings/ users/ stats/ site/
├── lib/
│   ├── contract/    generated; never edited
│   ├── actions/ hooks/
│   ├── pay/ bill/ receipt/ wallet/ settings/ auth/ dashboard/ site/ theme/   (exist)
│   ├── invoice/ users/ stats/                                                (to add)
│   └── types/ utils/ validations/ + api-client.ts api-server.ts api-routes.ts constants.ts money.ts server-clock.ts explorer.ts announce.ts network.ts
├── proxy.ts         request gate (Next.js 16 name for middleware)
├── public/brand/    attribution logos
└── styles/          tokens.css, globals.css
```

`lib/` holds no JSX. `tools/` is not app code.

### 5.2 Route structure (exact routes)

| ID | URL | File |
| --- | --- | --- |
| P01 | `/` | `app/(public)/page.tsx` |
| P02 | `/pay/[id]` (`?mint=<mint>` or `?mint=plan`) | `app/(public)/pay/[id]/page.tsx` + `layout.tsx` (wallet provider) + `loading.tsx` |
| — | `/pay` | `app/(public)/pay/page.tsx` → `redirect("/")` |
| P03 | `/receipt/[id]` | `app/(public)/receipt/[id]/page.tsx` + `loading.tsx` |
| — | `/receipt` | `app/(public)/receipt/page.tsx` → `redirect("/")` |
| P04 | `/preview` (`?address=`) | `app/(public)/preview/page.tsx` |
| P05 | `/auth/login` (`?next=`) | `app/(auth)/auth/login/page.tsx` |
| P06 | `/auth/register` | `app/(auth)/auth/register/page.tsx` |
| — | `/auth` | `app/(auth)/auth/page.tsx` → `redirect(LOGIN_ROUTE)` |
| P07 | `/dashboard` | `app/(dashboard)/dashboard/page.tsx` → redirect by session role |
| P08 | `/dashboard/settings` | `app/(dashboard)/dashboard/settings/page.tsx` |
| P09 | `/dashboard/users` (`?offset=&limit=`) | `app/(dashboard)/dashboard/(admin)/users/page.tsx` |
| P10 | `/dashboard/users/[id]` | `app/(dashboard)/dashboard/(admin)/users/[id]/page.tsx` |
| P11 | `/dashboard/stats` (`?period=day|month|year`) | `app/(dashboard)/dashboard/(admin)/stats/page.tsx` |
| P12 | any unmatched | `app/not-found.tsx` |
| P13 | render error | `app/error.tsx`, `app/global-error.tsx`, `error.tsx` per route group |
| R1 | `POST`, `DELETE /api/session` | `app/api/session/route.ts` |
| R2 | `POST /api/register` | `app/api/register/route.ts` |

The `(admin)` route group adds `app/(dashboard)/dashboard/(admin)/layout.tsx`, which calls `notFound()` unless the session role is `ADMIN` (Phase 3 §5, Phase 7 FA-A4). URLs are unchanged.

Route constants to add to `lib/constants.ts`: `PAY_ROUTE`, `RECEIPT_ROUTE`, `PREVIEW_ROUTE`, `USERS_ROUTE`, `STATS_ROUTE`, and the param names for `?mint=`, `?address=`, `?period=`. `TOKEN_PARAM` and `PLAN_CHOICE` already exist in `lib/pay/constants.ts`; `NEXT_PARAM` in `lib/auth/constants.ts`.

### 5.3 Layouts (what each provides, never what it shows)

| Layout | Provides |
| --- | --- |
| `app/layout.tsx` | `lang`, global styles, pre-paint theme script (`lib/theme/script.ts`), root metadata with `TITLE_TEMPLATE`, skip-link target (`MAIN_CONTENT_ID`), live announcer region (X-S3), connection-status listener (X-S2) |
| `app/(public)/layout.tsx` | `QueryProvider` |
| `app/(public)/pay/[id]/layout.tsx` | `WalletProvider` bound to the invoice's network |
| `app/(auth)/layout.tsx` | `QueryProvider`; `robots: noindex` |
| `app/(dashboard)/layout.tsx` | Session read (`getSession()`); `QueryProvider`; `robots: noindex` |
| `app/(dashboard)/dashboard/(admin)/layout.tsx` | Admin gate → `notFound()` |

### 5.4 Providers and contexts

| Provider | File | Scope |
| --- | --- | --- |
| `QueryProvider` | `components/providers/query-provider.tsx` (to add) | Route-group layouts. One `QueryClient` per browser session, created in `useState`, configured with `QUERY_DEFAULTS` |
| `WalletProvider` | `components/providers/wallet-provider.tsx` (to add) | P02 only. Endpoint `rpcEndpoint(network)` from `lib/wallet/config.ts`, which goes through `POST /api/rpc/{network}` (`V-C9`) |
| Theme | none | `localStorage` + `useSyncExternalStore`; pre-paint script |

No application-defined React context and **no global store** (Phase 7 §9–§10). The invoice reaches P02's client island as props from the Server Component.

### 5.5 Hooks organization

The transport (`@/lib/api-client`) is called **only** from hooks in `lib/hooks/` (`api-access-boundary` lint rule). One resource per hook. Query keys come from `lib/pay/query-keys.ts` (`payKeys`); extend it for new resources.

Existing hooks (21): `use-invoice`, `use-payment-status`, `use-wallet-connect`, `use-scan`, `use-token-safety`, `use-quote`, `use-countdown`, `use-plan`, `use-quote-batch`, `use-pay-flow`, `use-pay-batch`, `use-submit`, `use-preview-scan`, `use-preview-safety`, `use-login`, `use-register`, `use-logout`, `use-update-profile`, `use-change-password`, `use-create-user`, `use-debounced-search`.

Hooks to add (12):

| Hook | Transport | Serves | Sprint |
| --- | --- | --- | --- |
| `use-fx` | `GET routes.fxTable` | P01-S4, P04-S4 | SP2 |
| `use-invoice-limits` | `GET routes.invoicesLimits` | P01-S4 | SP2 |
| `use-health` | `GET routes.healthCheck` | P01-S2, P02-S1 | SP2 |
| `use-create-invoice` | `POST routes.invoicesCreate` + `Idempotency-Key` | P01-S3 | SP2 |
| `use-share-links` | `GET routes.shareLinks` | P01-S5, P02-S9 | SP2 |
| `use-blink-action` | `GET routes.actionsPay` | P02-S9 | SP3 |
| `use-token-cost` | `GET routes.tokensCost` (`intentId`, `owner`) | P02-S5 | SP3 |
| `use-preview-plan` | `POST routes.planPreview` | P04-S4 | SP4 |
| `use-online` | `useSyncExternalStore` over `lib/network.ts` | X-S2 | SP1 |
| `use-theme` | `useSyncExternalStore` over `localStorage` | P08-S3 | SP5 |
| `use-update-user` | Server Action `update-user` (to add) | P10-S2 | SP6 |
| `use-delete-user` | Server Action `delete-user` (to add) | P10-S3 | SP6 |

Server Actions to add: `lib/actions/update-user.ts`, `lib/actions/delete-user.ts`.

### 5.6 Component organization

Placed by pagecraft layer (Phase 7 §12):

| Layer | Folder |
| --- | --- |
| 1–2 Token, scale class | `styles/tokens.css`, `styles/globals.css` |
| 3 Primitive | `components/ui/` |
| 4 Brand | `components/brand/` |
| 5 Pattern | `components/patterns/` |
| 6 Mark | `components/common/` |
| 7–10 Row, list or modal, section, console | `components/<feature>/` (one file per Phase 5 section, named after it) |
| 11 Page | `app/**/page.tsx`, composes sections only (`page-composes-only`) |
| 12 Chrome | `components/chrome/` |
| 13–14 Portal and root layouts | `app/(group)/layout.tsx`, `app/layout.tsx` |

Rules: reuse `components/ui` and `components/common` first; a pattern used twice leaves the page that made it; views consume hooks and never import the transport; Base UI only (Radix and React Aria are banned by lint).

---

## 6. Phase 8 implementation: sprints

Authority: [Phase 8 — Implementation Roadmap](phase-8-implementation-roadmap.md).

### 6.1 Priority order

1. D0 Shared setup
2. D1 Merchant path (P01)
3. D2 Buyer path, one token (P02)
4. D3 Proof (P03, P12, P13)
5. D4 Dust plan and preview (P02-S6, P04)
6. D7 Quality and submission (the submission never waits for D5/D6)
7. D5 Accounts (P05–P08)
8. D6 Admin (P09–P11)

### 6.2 Sprint breakdown (sized to the deadline)

| Sprint | Window (UTC) | Owner | Build | Flows | Depends on | Exit check |
| --- | --- | --- | --- | --- | --- | --- |
| SP1 | 12 Dec | Coordinator | Route-group layouts, `QueryProvider`, `use-online`, X-S1–X-S3, P12, P13, primitives the P01/P02 concepts need, `SITE_NAME`/`SITE_DESCRIPTION` set to AnyPay's, route constants | S9 | — | Type-check and scoped lint pass; root layout renders P12 |
| SP2 | 13 Dec AM | Worker | P01 (P01-S1–S5); `use-fx`, `use-invoice-limits`, `use-health`, `use-create-invoice`, `use-share-links`; `lib/invoice/` | F1, F2, H1, S3, S8 | SP1 | Devnet invoice created from the live backend; share targets work |
| SP3 | 13 Dec PM | Worker | P02 one token (P02-S1–S5, S7–S10); `WalletProvider`; `use-token-cost`, `use-blink-action` | F3, H2, S1, S2 | SP1, SP2 (an invoice to pay) | Devnet payment from Phantom and Solflare reaches `PAID` |
| SP4 | 14 Dec AM | Worker | P03 (P03-S1–S5); P02-S6 dust plan; P04 (P04-S1–S4); `use-preview-plan` | F4, F5, F6, H3 | SP3 | Receipt server-rendered; sample-wallet preview shows safety for the 10 most valuable tokens |
| SP5 | 14 Dec PM | Coordinator + worker | Phase 9 critical items, README screenshots; P05–P08, R1, R2, `use-theme`, `proxy.ts` redirect to role home, `robots.ts`, `sitemap.ts` | S4, S5, S6, H4 | SP4 | Fresh-browser Definition of Done run passes |
| SP6 | 15 Dec | Worker + coordinator | P09–P11, `(admin)` gate, `update-user`, `delete-user` and their hooks; chart decision via stackcraft; demo video, deploy, submit | S7, H5 | SP5 | Submitted once, before 23:59:59 UTC |

### 6.3 Milestones

| ID | Milestone | Target | Evidence |
| --- | --- | --- | --- |
| M1 | Shared layers landed | 12 Dec | pagecraft layer report table |
| M2 | First real invoice | 13 Dec AM | Devnet `PaymentIntent` from P01 |
| M3 | First verified payment | 13 Dec PM | `PAID` via P02, receipt id |
| M4 | Definition of Done | 14 Dec PM | Fresh-browser run on the live URLs |
| M5 | Submitted | 15 Dec | Superteam Earn confirmation |

### 6.4 External dependencies to watch

| Item | Waits on |
| --- | --- |
| P01 mainnet option | `liveEnabled` from `GET /api/health` |
| P02-S9 Blink | Which domain serves `/api/actions` and `actions.json` (Phase 3 IA-A4) |
| P02 fee cover | Backend `SPONSOR_ENABLED` and relayer funds |
| P04 | The backend's CoinGecko Analyst key (wallet balances are Analyst+ only) |
| P08-S2, C39 | `POST /api/users/me/password` (**No endpoint**, A4): stays Specified |
| P09-S3 | Search, filters and total on `GET /api/users` (**No endpoint**, IA-A3): stays Specified |
| P11-S3 | Chart library through stackcraft, or the data table alone |
| Token logos | `remotePatterns` hosts from live scan responses (Phase 7 FA-A5) |

### 6.5 Risks to manage while building

R1 schedule (build in priority order), R2 concept approvals (one round per page, shared layers first), R3 rate limits (`RATE_LIMITED` is a designed state; never poll faster than 2 s), R4 wallet differences (test Phantom and Solflare on desktop and phone in SP3), R6 D5/D6 slipping (they stay Scheduled; deferral needs the owner's instruction), R8 never copy the Builder Kit wallet recipe, R9 never mock a price. Full table: Phase 8 §6.

### 6.6 Per-page build cards

One card per page: what to read, what to wire, what proves it. Sections are in Phase 5, contracts in Phase 6, Q-items in Phase 9. Cross-cutting X-S1–X-S3 and C45–C48 apply wherever the page shows market data or changes state.

**P01 — Invoice creation** · SP2 · worker

| Item | Detail |
| --- | --- |
| Flows | F1, F2, H1, S3, S8 |
| Sections | P01-S1 Product promise, P01-S2 Network availability, P01-S3 Invoice details, P01-S4 Live rate and limits, P01-S5 Share targets; X-S1, X-S2, X-S3 |
| Contracts | C01–C08, C09, C10, C11, C48 |
| Hooks | `use-fx`, `use-invoice-limits`, `use-health`, `use-create-invoice`, `use-share-links` (all to add) |
| Endpoints | `GET /api/fx`, `GET /api/invoices/limits`, `GET /api/health`, `POST /api/invoices`, `GET /api/pay/{id}/links` |
| Rules | `V-BR2`, `V-BR3`, `V-BR4`, `V-BR10`, `V-BR15`, `V-BR17`, `V-BR19` |
| Prove with | Q040, Q049, Q071, Q073, Q074, Q080, Q090–Q093, Q122 |

**P02 — Checkout** · SP3 (one token), SP4 (dust plan) · worker

| Item | Detail |
| --- | --- |
| Flows | F2, F3, F4, H2, S1, S2 |
| Sections | P02-S1 Bill, P02-S2 Payment progress, P02-S3 Wallet connection, P02-S4 Token choice, P02-S5 Safety detail, P02-S6 Dust plan, P02-S7 Price hold, P02-S8 Approve and send, P02-S9 Share and Blink, P02-S10 Test money help; P04-S1–P04-S3 reused; X-S1–X-S3 |
| Contracts | C09–C28, C45–C48 |
| Hooks | Existing: `use-invoice`, `use-payment-status`, `use-wallet-connect`, `use-scan`, `use-token-safety`, `use-quote`, `use-countdown`, `use-plan`, `use-quote-batch`, `use-pay-flow`, `use-pay-batch`, `use-submit`. To add: `use-token-cost`, `use-blink-action`, `use-share-links`, `use-health` |
| Endpoints | `GET /api/pay/{id}`, `GET /api/pay/{id}/status`, `POST /api/pay/{id}/scan`, `GET /api/tokens/{mint}/safety`, `GET /api/tokens/{mint}/cost`, `POST /api/pay/{id}/quotes`, `POST /api/pay/{id}/plan`, `POST /api/pay/{id}/quotes/batch`, `POST /api/pay/{id}/payments`, `GET /api/pay/{id}/links`, `GET /api/actions/pay/{id}`, `POST /api/rpc/{network}` |
| Rules | `V-BR1`, `V-BR5`–`V-BR14`, `V-BR17`, `V-BR19` |
| Prove with | Q015–Q024, Q047, Q048, Q051, Q052–Q054, Q062, Q063, Q075–Q089, Q101, Q102, Q123, Q140–Q145, Q148–Q150, Q155, Q156 |

**P03 — Receipt** · SP4 · worker

| Item | Detail |
| --- | --- |
| Flows | F6 |
| Sections | P03-S1 Verification outcome, P03-S2 Amounts, P03-S3 Payments, P03-S4 Keep and share, P03-S5 Not-yet-paid routing; X-S1, X-S3 |
| Contracts | C09, C10, C34, C35, C48 |
| Data | `lib/receipt/server.ts` (`GET /api/receipts/{id}`), `lib/pay/server.ts` (`GET /api/pay/{id}`) for destination and note (PB-A1) |
| Rules | `V-BR8`, `V-BR9`, `V-BR18` |
| Prove with | Q028, Q063, Q076–Q079, Q082, Q100, Q139, Q140 |

**P04 — Wallet preview** · SP4 · worker

| Item | Detail |
| --- | --- |
| Flows | F5, H3, S2 |
| Sections | P04-S1 Address entry, P04-S2 Holdings, P04-S3 Safety checks, P04-S4 Plan trial; P02-S5 reused; X-S1–X-S3 |
| Contracts | C15, C27, C29–C33, C48 |
| Hooks | `use-preview-scan`, `use-preview-safety`, `use-token-safety` (exist); `use-preview-plan`, `use-fx` (to add) |
| Endpoints | `POST /api/preview/scan`, `POST /api/preview/plan`, `GET /api/tokens/{mint}/safety`, `GET /api/fx` |
| Rules | `V-BR16`, `V-BR17` |
| Prove with | Q028, Q055, Q058, Q094, Q122, Q146, Q147 |

**P05 — Sign in** and **P06 — Register** · SP5 · worker

| Item | Detail |
| --- | --- |
| Flows | S4, S5 |
| Sections | P05-S1 Sign-in, P06-S1 Registration; X-S3 |
| Contracts | C36, C37 |
| Hooks and actions | `use-login`, `use-register`, `lib/actions/sign-in.ts` (exist); handlers R1 `app/api/session/route.ts`, R2 `app/api/register/route.ts` (to add) |
| Endpoints | `POST /api/auth/login`, `POST /api/auth/register` (through R1, R2) |
| Rules | `V-BR21` |
| Prove with | Q005–Q008, Q095, Q096, Q151 |

**P07 — Dashboard entry** and **P08 — Profile and settings** · SP5 · worker

| Item | Detail |
| --- | --- |
| Flows | H4, S6 |
| Sections | P08-S1 Profile details, P08-S2 Password (Specified, No endpoint), P08-S3 Appearance, P08-S4 Session; X-S3 |
| Contracts | C38, C39 (Specified), C40, C50 |
| Hooks and actions | `use-update-profile`, `use-change-password`, `use-logout`, `update-profile.ts`, `change-password.ts`, `sign-out.ts` (exist); `use-theme` (to add) |
| Endpoints | `GET /api/users/me`, `PATCH /api/users/{id}`; password: **No endpoint** (A4) |
| Rules | `V-BR20`, `V-BR21` |
| Prove with | Q007, Q095, Q098, Q111, Q151 |

**P09 — Users**, **P10 — User detail**, **P11 — Sign-up stats** · SP6 · worker

| Item | Detail |
| --- | --- |
| Flows | H5, S7 |
| Sections | P09-S1 User list, P09-S2 Create user, P09-S3 Find and narrow (Specified, No endpoint), P10-S1 User record, P10-S2 Role and status, P10-S3 Delete user, P11-S1 Period, P11-S2 Period total, P11-S3 Trend; X-S3 |
| Contracts | C41–C44, C49 |
| Data and actions | `lib/users/server.ts`, `lib/stats/server.ts`, `update-user.ts`, `delete-user.ts`, `use-update-user`, `use-delete-user` (to add); `create-user.ts`, `use-create-user` (exist) |
| Endpoints | `GET`, `POST /api/users`; `GET`, `PATCH`, `DELETE /api/users/{id}`; `GET /api/stats/users/total`; `GET /api/stats/users/series` |
| Rules | `V-BR20` |
| Prove with | Q029, Q057, Q069, Q097, Q105, Q152–Q154 |

**P12 — Not found** and **P13 — Server error** · SP1 · coordinator

| Item | Detail |
| --- | --- |
| Flows | S9 |
| Sections | P12-S1 Not-found recovery, P13-S1 Error recovery |
| Copy | `NOT_FOUND_TITLE`, `NOT_FOUND_BODY`, `HOME_LABEL`, `ERROR_TITLE`, `ERROR_BODY`, `RETRY_LABEL`; `BILL_NOT_FOUND` for unknown bills |
| Prove with | Q103, Q112, Q126, Q149 |

---

## 7. Phase 9 implementation: QA checklist

Authority: [Phase 9 — QA Checklist](phase-9-qa-checklist.md). Part A (system review) has already passed. Part B is the 160-item build checklist. Each page runs the items that apply before moving from **Built** to **Verified**.

### 7.1 Checklist by category

| Category | Items | What it proves, in short |
| --- | --- | --- |
| Accessibility (WCAG 2.2 AA) | Q001–Q032 | axe clean at three widths, both themes; one `<main>` and a skip link; unique titles; labelled controls with linked errors; redundant entry and accessible authentication; focus visible and not obscured; target size 24 px (44 px on touch); nothing by colour alone; contrast; reflow at 320 px; countdown announced at 30 s and 10 s only; flow steps announced; confirmations trap and return focus; arrow-key token choice; disclosures with `aria-expanded`; leg states as text; QR with a link alternative; copy feedback announced; new-tab hints; reduced motion; data tables with captions; stats as a table; offline announced; `lang`; screen-reader pass of F3 |
| Behavioural consistency | Q033–Q043 | Same label per status everywhere; same copy and action per error code; one copy behaviour; one address and money format; `NETWORK_LABELS`; one retry-after behaviour; busy submits ignore repeats; "bill" and "invoice" wording; no jargon; attribution with every market datum |
| Responsiveness | Q044–Q051 | 390 and 1440 as separate compositions; no action lost with a column; touch fallbacks; in-wallet browsers on iOS and Android; open-in-wallet hand-off; numeric keyboard; no orientation lock; hold time perceivable after the wallet app |
| Scalability | Q052–Q058 | Polling stops at terminal status or 90 s; no automatic repeat scans or plans; plan throttle respected; preview safety two at a time, ten automatic; FX cached and shared; users within `MAX_PAGE_SIZE`; large wallets don't block input |
| Performance | Q059–Q066 | LCP < 2.5 s, CLS < 0.1, INP < 200 ms; wallet and QR code only where needed; bill and receipt server-rendered; `next/image` for logos; no unused dependency; self-hosted fonts |
| Loading behavior | Q067–Q072 | Every busy state names what it's doing; stale never shown as current; previous page or period kept while loading; segment loading states; checkout link before share targets; "reconnecting" not "connect" |
| Data integrity and money | Q073–Q094 | Integer money; indicative USDC on P01; server ranking untouched; paid only on `PAID`; `PARTIAL`, `UNMATCHED`, overpay from the server; idempotency key; duplicate submit returns the original; `DUPLICATE` not double-counted; expired quotes unsignable; server clock; fee cover and account setup lines from quote fields; plan payable gate; legs in order; SOL left out with fee cover on devnet; no fallback prices; live limits; note length; mainnet only while live; preview never signs |
| Security and privacy | Q095–Q105 | Token in an httpOnly cookie only; internal `next` only; admin routes 404 to others; Server Actions re-check session and validate; no secrets client-side; `noindex` and `robots.txt`; RPC through the proxy; fee payer checked; error digests hidden; `noopener noreferrer`; no self-delete |
| Frontend readiness | Q106–Q114 | Route at its Phase 7 path; right providers; "to add" hooks exist and are tested; every Phase 5 state reachable; Phase 6 keyboard, ARIA and error rows met; empty and fallback routes; AnyPay site name; owner-approved concept logged |
| Developer experience | Q115–Q121 | Type-check; scoped lint; scoped tests; colocated tests for new logic; constants in feature files; `docs/stack.md` rows; `contract:check` |
| SEO readiness | Q122–Q126 | P01/P04 metadata; P02 Open Graph + `noindex`; sitemap lists P01, P04; canonical URLs; real 404 and 500 statuses |
| Maintainability | Q127–Q133 | Pages add no state transitions; nothing hardcoded; shared patterns lifted; every element in a pagecraft layer; contract types only; no Radix or React Aria; Phase 8 statuses updated |
| Cross-browser and wallet | Q134–Q139 | Current Chrome, Safari, Firefox, Edge; iOS Safari, Android Chrome; Phantom and Solflare extension and app; wrong-cluster message; clipboard fallback; receipt print |
| End-to-end scenarios | Q140–Q156 | Devnet SOL payment to receipt; USDC with fee cover; two-leg dust plan; quote expiry then re-price; decline then approve; underpay then pay the rest; preview sample wallet with plan trial; invalid address; non-payable statuses; unknown invoice; throttled plan; register, edit, sign out, sign in with `next`; admin user actions; stats periods; non-admin 404; offline mid-flow; mainnet swap when live |
| Pre-submission | Q157–Q160 | Fresh-browser Definition of Done; README screenshots from the live backend; attribution on P01–P04; all headless browsers and dev servers closed |

### 7.2 Accessibility verification

Per page, inside the pagecraft verify step: inject axe-core into the headless page (not installed), at 390, 768 and 1440, light and dark. Fix every violation or name it with a reason. Then do a keyboard-only pass of every Phase 6 contract the page uses. For P02, also do a screen-reader pass of F3 (Q032).

### 7.3 Performance targets

Read Core Web Vitals from the headless page with `PerformanceObserver`: LCP under 2.5 s, CLS under 0.1, and INP under 200 ms from a scripted interaction (token choice on P02, amount entry on P01). Trace each miss to its layer.

### 7.4 Browser and wallet compatibility

Q134–Q139. The wallet matrix is Phantom and Solflare, each as extension and as in-app browser on iOS and Android. A wallet on the wrong cluster gets the S1 network message.

### 7.5 Responsive behaviour verification

Q044–Q051, plus pagecraft "Responsive": 390 px and 1440 px are two compositions, not one layout squeezed.

### 7.6 Interaction contract completeness

For every contract a page uses, check each row of the contract: States (all reachable), Keyboard support, ARIA, Validation rules, Loading behavior, Error behavior, Content rules, Do and Don't. A contract is only **Verified** when every row holds.

---

## 8. Code patterns and standards

Snippets show TypeScript logic only. How any view looks is decided at build time.

### 8.1 Page and component file conventions

- Kebab-case files, one component per file, file named after the component.
- A page file composes sections only. It fetches on the server, decides `notFound()` or `redirect()`, exports `metadata` or `generateMetadata`, and passes data down.
- A section file is named after its Phase 5 section (e.g. the P02-S4 Token choice section) and lives in `components/<feature>/`.
- Client islands are as small as the interaction allows; the bill (P02-S1) and the receipt (P03) render on the server.
- A page inside a layout never adds a second `<main>`.
- Copy used twice goes in `lib/<feature>/constants.ts`. Seed data, if any, goes in `lib/data/`, never in a page.
- DOM ids come from constants (e.g. `PICKER_ROW_ID_PREFIX`) or `useId`.
- Follow the pagecraft layer files for each layer's Baseline. This prompt defines no visual template.

### 8.2 Hook patterns (public checkout)

Public reads and writes go through TanStack Query hooks in `lib/hooks/`. The pattern, from the existing `use-scan`:

```ts
// lib/hooks/use-scan.ts (exists)
export const useScan = (id: string, owner: string | null) =>
    useQuery({
        queryKey: payKeys.scan(id, owner ?? ""),
        queryFn: owner
            ? async () => {
                  const body: ScanRequestDto = { owner };
                  return (await query.post(routes.scanScan(id), body)).data;
              }
            : skipToken,
        retry: shouldRetry,
    });
```

A new read hook follows it exactly (sketch for `use-fx`, to add):

```ts
// lib/hooks/use-fx.ts (to add) — extend payKeys with fx() first
export const useFx = () =>
    useQuery({
        queryKey: payKeys.fx(),
        queryFn: async () => (await query.get(routes.fxTable())).data,
        retry: shouldRetry,
    });
```

Rules:

- Keys come from `payKeys` (`lib/pay/query-keys.ts`). `invoiceLimits()` and `health()` already exist there; add `fx()`, `links(id)`, `cost(mint, id, owner)` and `blink(id)` as you need them.
- `retry: shouldRetry` (`lib/pay/errors.ts`) retries only 5xx, at most `QUERY_RETRY_LIMIT` times, and never a fee-cover refusal.
- Hooks return the backend error untouched. Sections map it (8.5).
- Invoice create sends an `Idempotency-Key` from `crypto.randomUUID()`, generated once per form attempt and reused on retry of that attempt (`V-BR10`, Q080).
- The pay flow's transitions live in `lib/pay/flow.ts` and `lib/pay/pay-batch.ts`, exposed by `use-pay-flow` and `use-pay-batch`. A page never adds a transition. A new one goes into `lib/` with a test.

### 8.3 API integration patterns

| Kind | Pattern | Where |
| --- | --- | --- |
| Endpoint paths and request/response types | `routes.<key>` and schemas from `@/lib/contract` | Everywhere; `lib/contract/` is never edited |
| Endpoints the backend doesn't publish | `apiRoutes` in `lib/api-routes.ts`: `session()` (R1), `register()` (R2), `changePassword()` (**No endpoint**, A4) | Nothing else goes there |
| Public server read (bill, receipt) | Plain `fetch` with `cache: "no-store"` in `lib/<feature>/server.ts` with `import "server-only"`; 404/422 → `null` → `notFound()` | `lib/pay/server.ts` (`findPublicInvoice`), `lib/receipt/server.ts` (exist) |
| Authenticated read | Server Component calling `backendFetch` from `lib/api-server.ts` (bearer from the cookie, `no-store`) | `lib/users/server.ts`, `lib/stats/server.ts` (to add); P08 reads `routes.usersGetMe` |
| Authenticated mutation | Server Action in `lib/actions/` returning `ActionResult` | Section 8.4 |
| Public read or write from the browser | TanStack Query hook | Section 8.2 |
| Wallet RPC | Wallet adapter endpoint from `rpcEndpoint(network)` | `lib/wallet/config.ts` |

Authenticated reads **never** use a Server Action: actions run serially and are never cached.

Hand-written Zod composes over generated schemas, for example the P01 schema composing `createInvoiceDtoSchema` with live limits from `GET /api/fx`:

```ts
// lib/invoice/schema.ts (to add) — limits come from the live FX response, never constants (V-BR3)
export const invoiceFormSchema = (limit: { minMinor: string; maxMinor: string }) =>
    createInvoiceDtoSchema.superRefine((value, ctx) => {
        const minor = BigInt(value.fiatMinor);
        if (minor < BigInt(limit.minMinor))
            ctx.addIssue({ code: "custom", path: ["fiatMinor"], message: FIELD_ERROR_COPY.BELOW_MIN });
        if (minor > BigInt(limit.maxMinor))
            ctx.addIssue({ code: "custom", path: ["fiatMinor"], message: FIELD_ERROR_COPY.ABOVE_MAX });
    });
```

The server's answer always wins. Client validation only saves a round trip.

### 8.4 Server Action pattern

Every authenticated mutation follows `lib/actions/update-profile.ts`:

```ts
"use server";
export const updateUser = async (
    id: string,
    input: UpdateUserInput,
): Promise<ActionResult<UserResponseDto>> => {
    const session = await getSession();
    if (!session) return { ok: false, status: 401, message: SIGNED_OUT_MESSAGE };

    const parsed = updateUserSchema.safeParse(input);
    if (!parsed.success) return { ok: false, status: 400, message: INVALID_REQUEST };

    const upstream = await backendFetch(routes.usersUpdate(id), {
        method: "PATCH",
        body: JSON.stringify(parsed.data),
    });
    return toActionResult(upstream, userResponseDtoSchema);
};
```

- `ActionResult<T>` is `{ ok: true; data: T } | { ok: false; status: number; message: string }` (`lib/types/api.ts`).
- Re-check the session in every action (Q098). Validate with a schema derived from the contract. Revalidate the affected routes on success (P09/P10 after role, status or delete).
- Backend refusals (`OWN_PROFILE_ONLY`, `ADMIN_ONLY_FIELDS`, `CANNOT_REMOVE_SELF`, `USER_EXISTS`) are passed through as plain-words messages by `toActionResult`.
- Client code calls actions through `use-*` mutation hooks (`use-update-profile`, `use-create-user`, and `use-update-user`/`use-delete-user` to add).

### 8.5 Error handling

One mapping, used everywhere (Phase 2 §4, Phase 6 Message rules):

```ts
const error = payErrorOf(mutation.error);   // lib/pay/errors.ts
// error.code       PayErrorCode | null (429 with no code → "RATE_LIMITED")
// error.action     PAY_ERROR_ACTION[code]  → the one recovery action (ACTION_LABEL for its words)
// error.message    PAY_ERROR_COPY[code]    → what happened, whether money moved
// error.fields     FieldErrorDto[]         → fieldMessagesOf(fields) → FIELD_ERROR_COPY per field
// error.retryAfter seconds                 → retry-after countdown (C27)
```

| Source | Copy | Action |
| --- | --- | --- |
| `PayErrorCode` (13) | `PAY_ERROR_COPY` | `PAY_ERROR_ACTION`: `requote`, `retry`, `pickAnotherToken`, `wait`, `replan`, `fixFields`, `payOwnFee`, `none` |
| `FieldErrorReason` (5) | `FIELD_ERROR_COPY` | Fix the named field; input kept |
| Wallet and landing (E-W1–E-W5) | `SIGNING_FAILED`, `SIGNER_UNAVAILABLE`, `FEE_PAYER_CHANGED`, `LANDING_TIMED_OUT`, `LANDING_FAILED` (`lib/pay/constants.ts`); wallet errors in `lib/wallet/errors.ts` | Phase 2 §4 |
| Not found | `BILL_NOT_FOUND` (P02), `NOT_FOUND_TITLE`/`NOT_FOUND_BODY` (P12) | `notFound()` |
| Render error | `ERROR_TITLE`, `ERROR_BODY`, `RETRY_LABEL` | `error.tsx` reset |
| Sign-in | `INVALID_CREDENTIALS` (never says which field) | Try again |

Rules:

- Every message says what happened, whether money moved ("Nothing was charged" where true), and the one next step.
- Payment failures are announced assertively; everything else politely (`lib/announce.ts`).
- Never invent data to cover a failure: no cached price, no estimate, no "probably paid" (`V-BR19`).
- `UNMATCHED` is never described as paid. `PARTIAL` always shows the remaining amount from the server.
- Statuses use their mapped labels: `INVOICE_STATUS_MARKS`, `LEG_STATUS_MARKS`, `SAFETY_LABEL`. Never the raw enum, and never colour alone.

### 8.6 Loading states

Per Phase 4's loading tables and each Phase 5 section's Loading states:

- Every busy state names what is happening: "Locking your price", "Approve in your wallet", "Sending your payment", "Waiting for the network to confirm" (`PAY_COPY`), "Working out which tokens to use".
- Repeat activation is ignored while busy.
- Results that are about to be replaced are never shown as current (Q068).
- Previous data stays until the next arrives: users page, stats period.
- Server-rendered pages use segment `loading.tsx` that names what is loading.
- Loading states reserve their result's space (CLS under 0.1); how is decided at build time.
- The countdown uses the server clock (`lib/server-clock.ts`, `use-countdown`), announced at 30 s and 10 s (`COUNTDOWN_ANNOUNCE_SECONDS`).

### 8.7 Empty states

Per Phase 4's empty tables and each Phase 5 section's Empty states:

| Where | Empty | Told |
| --- | --- | --- |
| P02 | Wallet not connected | `PAY_COPY.connect` |
| P02 | Nothing can pay | Each excluded token's `reasonText`; faucets on devnet (`DEVNET_FAUCETS`); dust plan offered with two or more holdings |
| P02 | Plan not payable | `PAY_COPY.notPayable` with the shortfall |
| P04 | No address yet | Sample wallet offered (`PREVIEW_SAMPLE_ADDRESS`) |
| P04 | No priced tokens | `PREVIEW_COPY.empty`; unpriced counted (`PREVIEW_COPY.unpricedCount`) |
| P08 | Optional fields unset | Stated as not set, not as errors |
| P09 | Past the last page | Back to the start |
| P11 | Zero sign-ups | A real 0, not an empty state |

---

## 9. Testing strategy

### 9.1 Unit test coverage targets

| Area | Target |
| --- | --- |
| `lib/money.ts`, `lib/pay/*`, `lib/receipt/*`, `lib/wallet/*` | Every exported function; every branch that touches money, status or error mapping. Property tests with `fast-check` for money conversions |
| New `lib/` code (schemas, server fetchers, actions, hooks' pure parts) | A colocated `.test.ts` per file |
| Error mapping | Every `PayErrorCode` and `FieldErrorReason` maps to copy and an action (exhaustive, typed `Record`) |

### 9.2 Integration test priorities

1. Server Actions: session missing, invalid input, backend refusal passed through, success.
2. Server fetchers: 404/422 → `null`, 5xx → throw.
3. Route handlers R1/R2: cookie set or cleared; bearer never in the response body.
4. Hooks against a mocked transport: retry policy, idempotency key reuse, key shape.

Component and view tests wait on the component test tooling choice (stackcraft, SETUP-CHECKLIST §6.2).

### 9.3 End-to-end scenarios

Phase 9 Q140–Q156, run on devnet against the live backend. They need an end-to-end runner chosen through stackcraft, otherwise they run by hand in a fresh browser in SP5. Q140 (create ₦25,000 → pay with devnet SOL → receipt with a Solscan link) is the Definition of Done path and is never skipped.

### 9.4 Accessibility testing

axe-core injected into the headless page per page (7.2); keyboard-only passes per contract; a screen-reader pass of F3 (Q032).

### 9.5 Running tests

Scoped, one heavy job at a time: `pnpm vitest related <files> --run`. The full `pnpm test` runs only in the batch-commit session.

---

## 10. Pre-merge checklist

Before reporting a page or shared layer done:

- [ ] The visual concept was approved and logged in `docs/owner-decisions.md`; the rendered page was reviewed.
- [ ] Every Phase 4 state of the page and every Phase 5 state of its sections is reachable and was checked.
- [ ] Every Phase 6 contract used meets every row.
- [ ] The page's applicable Phase 9 items pass; any that can't run are named with a reason.
- [ ] Heavy-job check done, then: `pnpm type-check`; `pnpm eslint <touched files>`; `pnpm vitest related <touched files> --run`.
- [ ] Screenshots at 390, 768, 1440, light and dark, reduced motion on; axe run; Core Web Vitals read.
- [ ] No hardcoded route, duration, enum or repeated copy; constants in their feature file.
- [ ] Contract types only; `lib/contract/` untouched; `pnpm contract:check` if the backend changed.
- [ ] No new dependency without a `docs/stack.md` row and the owner's approval.
- [ ] Headless browsers closed (`pgrep -f -- --headless=new` prints nothing); dev servers you started are stopped.
- [ ] Phase 8 statuses updated for every page, section, contract and flow touched (section 12).
- [ ] The report is one table: item, state (✅/❌), who it waits on, link. It says which checks were scoped and that the full gate belongs to the batch-commit session.

---

## 11. Deployment readiness

From Phase 8 §9 and Phase 9 §19:

- [ ] The frontend deploys on Vercel from `staging`; the backend deploys separately.
- [ ] `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SITE_URL` are set per environment; `JWT_PUBLIC_KEY` is set server-side; no secret is in a public variable.
- [ ] `robots.txt` disallows `/pay/`, `/receipt/`, `/dashboard/`, `/auth/`; the sitemap lists P01 and P04 only.
- [ ] `pnpm contract:check` passes against the deployed backend's `openapi.json`.
- [ ] The fresh-browser Definition of Done run on the live URLs passes (Q157).
- [ ] Attribution with the Brand Kit logo and link is on P01, P02, P03, P04 (Q159).
- [ ] No keys in git history (`TEAM_BRIEFING.md` §13).
- [ ] Submitted once, before 15 Dec 2026 23:59:59 UTC.

---

## 12. Scope preservation and status updates

- **Never delete a specified feature because it isn't built.** Not built is a Phase 8 status. Removal needs an explicit instruction from the owner naming the feature.
- **No-endpoint items stay Specified.** P08-S2 and C39 (change password) wait on `POST /api/users/me/password`. P09-S3 (user search and filters) waits on query parameters and a total on `GET /api/users`. A1–A6 (invoice history, notifications, messages, KPIs, cancel) wait on their endpoints. Never stub them with invented data.
- **Updating Phase 8 is part of finishing.** When an item changes state, update its row in [Phase 8 §10](phase-8-implementation-roadmap.md): **Scheduled** → **In progress** → **Built** (merged, rendered page reviewed) → **Verified** (its Phase 9 items pass). **Deferred** needs a reason and a revisit trigger, and only the owner can defer.
- **Implementation never edits Phases 1–7.** If building shows a phase is wrong (the backend disagrees, a state is missing), flag it to the coordinator with the file and the line. The coordinator corrects the phase and records the change.
- **A renamed or moved feature** carries a note of what it was and why it changed.

---

## 13. Where to look

| I need… | Go to |
| --- | --- |
| Who the users are and what they need | [Phase 1](phase-1-product-vision.md) §6–§8 |
| A business rule (money, quotes, statuses, limits) | [Phase 1](phase-1-product-vision.md) §9 (`V-BR*`) |
| What is not built because the backend lacks an endpoint | [Phase 1](phase-1-product-vision.md) §19; [Phase 8](phase-8-implementation-roadmap.md) §10.5 |
| A journey step by step, with failures | [Phase 2](phase-2-experience-maps.md) §1–§3 |
| What to do for an error code | [Phase 2](phase-2-experience-maps.md) §4; [Phase 6](phase-6-interaction-contracts.md) Message rules |
| What a status means | [Phase 2](phase-2-experience-maps.md) §5; [Phase 6](phase-6-interaction-contracts.md) Status label rules |
| Which pages exist, routes, who can reach them | [Phase 3](phase-3-information-architecture.md) §1–§5 |
| Words to use (bill, invoice, vendor, network labels) | [Phase 3](phase-3-information-architecture.md) §7 |
| Redirects and not-found behaviour | [Phase 3](phase-3-information-architecture.md) §13–§14 |
| A page's tasks, data and states | [Phase 4](phase-4-page-blueprints.md) |
| A section's responsibilities, accessibility and states | [Phase 5](phase-5-section-blueprints.md) |
| How an interactive element behaves (keyboard, ARIA, validation) | [Phase 6](phase-6-interaction-contracts.md) |
| File paths, providers, hooks, API organization | [Phase 7](phase-7-frontend-architecture.md); section 5 of this prompt |
| What's next, and the status of anything | [Phase 8](phase-8-implementation-roadmap.md) |
| How to prove a page is done | [Phase 9](phase-9-qa-checklist.md); section 7 of this prompt |
| Getting a machine ready | [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md) |
| A map of every artifact | [DESIGN-OS-COMPLETE.md](DESIGN-OS-COMPLETE.md), [ARTIFACT_INDEX.md](ARTIFACT_INDEX.md) |
| A quick start | [START_HERE.md](START_HERE.md), [README.md](README.md) |
| How UI layers work | `.claude/skills/pagecraft/SKILL.md` |
| How to choose a library | `.claude/skills/stackcraft/SKILL.md` |
| Project rules | `frontend/.claude/CLAUDE.md` |
| Product intent, deadline, attribution, Definition of Done | `docs/TEAM_BRIEFING.md` |
| The seed prompt behind this OS | [`design-os/MASTER_PROMPT_COMPLETE.md`](../../design-os/MASTER_PROMPT_COMPLETE.md) |
