# AnyPay Design OS — Artifact Index

Version 1.0 · 2026-12-12

Entry: [START_HERE.md](START_HERE.md) · Overview: [README.md](README.md) · Master index: [DESIGN-OS-COMPLETE.md](DESIGN-OS-COMPLETE.md) · Setup: [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md) · Build: [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md)

This is the detailed index. For each phase it gives what the phase is, who needs it, when to reach for it, what it contains and how it connects to the other phases. It closes with reading orders, search keywords and a build status roll-up.

---

## Table of contents

1. Phase 1 — Product Vision
2. Phase 2 — Experience Maps
3. Phase 3 — Information Architecture
4. Phase 4 — Page Blueprints
5. Phase 5 — Section Blueprints
6. Phase 6 — Interaction Contracts
7. Phase 7 — Frontend Architecture
8. Phase 8 — Implementation Roadmap
9. Phase 9 — QA Checklist
10. Implementation files in detail
11. Reading orders by role
12. Search keywords
13. Build status roll-up
14. Page-to-phase map
15. Flow-to-page map
16. Sprint-to-item map

---

## 1. Phase 1 — Product Vision

**File:** [phase-1-product-vision.md](phase-1-product-vision.md)

**Description.** Phase 1 is the single source of truth for why AnyPay exists. It states the four capabilities the product leads with: fiat-priced invoices with a locked quote, paying with any token and settling in USDC, server-side on-chain verification, and Blink plus Solana Pay sharing. It names five personas and eleven jobs, and sets 21 business rules, each traced to the backend file that enforces it. Its principles describe how the product treats people (plain words, the server is the truth, every failure has a next step), and it makes no visual decisions.

**Who needs it:** everyone, first. Product owns it. Engineers cite its rules (`V-BR*`) when a behaviour is questioned.

**When to reference it:**
- Deciding whether a feature is in scope (non-goals `V-N*`).
- Settling who computes something: the backend always does (`V-BR1`).
- Explaining a money rule: minor units, limits, quote lock, idempotency.
- Checking a constraint: deadline, pinned libraries, rate limits.

**What it contains:** business vision; purpose (`V-P1`–`V-P4`); goals (`V-G1`–`V-G5`); value proposition; competitive positioning; primary and secondary personas (`V-R1`–`V-R5`); jobs to be done (`J1`–`J11`); business rules (`V-BR1`–`V-BR21`); success metrics; KPIs; North Star; governance; platform constraints (`V-C1`–`V-C10`); product principles; implementation philosophy; non-goals (`V-N1`–`V-N8`); future scalability; assumptions (`A1`–`A8`, including six No-endpoint needs).

**How it flows to other phases:** personas feed Phase 2's flows and Phase 3's role navigation. Rules constrain Phase 4–6 states and Phase 9 checks. The No-endpoint assumptions travel into Phase 8 §10.5.

## 2. Phase 2 — Experience Maps

**File:** [phase-2-experience-maps.md](phase-2-experience-maps.md)

**Description.** Phase 2 maps every journey before any page exists. For each one it gives intent, trigger, entry points, steps, decision points, emotional state, failures, recovery, system behaviour, completion criteria and dependencies. The core is F3, paying with one token: bill, connect, scan, choose, quote, hold, sign, submit, confirm. The error recovery catalogue gives each `PayErrorCode`, `FieldErrorReason` and wallet error one recovery action and says whether money moved.

**Who needs it:** product and design to check intent; engineers to implement the failure and recovery paths; QA to write scenarios.

**When to reference it:**
- Working out what should happen after any error.
- Deciding when to poll, re-quote or re-plan.
- Writing end-to-end scenarios.
- Checking which networks a flow runs on.

**What it contains:** primary flows F1 (create invoice), F2 (share), F3 (pay with one token), F4 (dust plan), F5 (mainnet preview), F6 (receipt); role homes H1–H5; supporting flows S1–S9 (wallet connect, safety detail, FX and limits, register, sign in, edit profile, admin, health, not-found and error recovery); the error recovery catalogue; status lifecycles for `IntentStatus`, `PaymentStatus` and `SafetyLevel`.

**How it flows to other phases:** Phase 3 assigns flows to pages. Phase 4 states cite `E-*` entries. Phase 6 message rules implement the catalogue. Phase 9 Part A checks coverage against it.

## 3. Phase 3 — Information Architecture

**File:** [phase-3-information-architecture.md](phase-3-information-architecture.md)

**Description.** Phase 3 turns the flows into structure: 13 pages and 2 frontend route handlers across the `(public)`, `(auth)` and `(dashboard)` route groups. It mirrors the backend's access rules exactly: public, bearer, and admin only. Admin routes return not-found to anyone else. It sets labels ("bill" for buyers, "invoice" for merchants), cross-links, SEO treatment, wayfinding, empty and fallback routes, and how future features slot in without new gates.

**Who needs it:** engineers wiring routes and gates; product checking reachability; QA testing permissions and fallbacks.

**When to reference it:**
- Adding or moving a route.
- Deciding who can reach a page.
- Choosing a user-facing term.
- Deciding whether a page is indexed.

**What it contains:** page registry (P01–P13, R1–R2); sitemap; navigation tiers; role-based navigation; permissions table; content taxonomy; labeling conventions; cross-links; search (user search is No endpoint); filtering; SEO; wayfinding; empty routes; fallback routes; future expansion; assumptions (IA-A1–IA-A5).

**How it flows to other phases:** the page IDs index Phase 4. Route groups become Phase 7's `app/` structure. Permissions become Phase 9 security checks.

## 4. Phase 4 — Page Blueprints

**File:** [phase-4-page-blueprints.md](phase-4-page-blueprints.md)

**Description.** Phase 4 gives one functional blueprint per page: purpose, business and user objectives, tasks in the user's own words, and required data, with each item citing its method and path. It also covers permissions, networks, device needs, and every loading, empty, error and success state. P02 (checkout) and P03 (receipt) add a table defining behaviour for each `IntentStatus`. Each page's dependencies name its sections, which fixes the section IDs Phase 5 defines.

**Who needs it:** the engineer building a page; the designer making its visual concept; QA checking its states.

**When to reference it:**
- Starting any page.
- Asking "what does the user see when this fails?" (answered in words, never placement).
- Checking which endpoint a page reads or writes.

**What it contains:** blueprints for P01 to P13, the cross-cutting sections X-S1 to X-S3, the omitted generic pages with reasons, and assumptions PB-A1 to PB-A4.

**How it flows to other phases:** sections go to Phase 5, hooks to Phase 7, and pages to Phase 8's status table. Every state becomes a Phase 9 check.

## 5. Phase 5 — Section Blueprints

**File:** [phase-5-section-blueprints.md](phase-5-section-blueprints.md)

**Description.** Phase 5 breaks every page into 44 sections, each doing one job. Each section has the same fields: purpose, responsibilities, data requirements, interaction model, device needs, accessibility, loading, error and empty states, reuse potential, and technical notes. It describes behaviour only. A closing coverage matrix proves that every value of every backend enum the UI shows has a defined state.

**Who needs it:** engineers splitting a page into parts; designers learning what each part must do; QA checking state coverage.

**When to reference it:**
- Building a section.
- Deciding whether a pattern can be reused (for example, the preview sections reused on the checkout).
- Checking accessibility requirements for a part of a page.

**What it contains:** P01 (5 sections), P02 (10), P03 (5), P04 (4), P05 (1), P06 (1), P08 (4), P09 (3), P10 (3), P11 (3), P12 (1), P13 (1), cross-cutting (3), the state coverage matrix, and assumptions SB-A1 to SB-A4.

**How it flows to other phases:** each interactive need becomes a Phase 6 contract. Sections map to Phase 7 hooks and to Phase 8 statuses.

## 6. Phase 6 — Interaction Contracts

**File:** [phase-6-interaction-contracts.md](phase-6-interaction-contracts.md)

**Description.** Phase 6 holds fifty contracts, each covering one interactive element: name, purpose, inputs, states, accessibility, keyboard, ARIA, interaction patterns, validation, loading, errors, content rules, do, don't and dependencies. It names element types and WAI-ARIA patterns because its job is behaviour, but never how or where anything appears. The message rules table maps every error to copy constants already in the repo. The status label rules forbid conveying any status by colour alone.

**Who needs it:** engineers implementing controls; accessibility review; QA.

**When to reference it:**
- Implementing keyboard or focus behaviour.
- Writing error copy.
- Deciding how a countdown, confirmation or live update is announced.

**What it contains:** contracts grouped by page and flow:
- C01–C08: invoice creation
- C09–C11: shared utilities
- C12–C28: checkout
- C29–C33: preview
- C34–C35: receipt
- C36–C40 and C50: account
- C41–C44 and C49: admin
- C45–C48: cross-cutting

It also holds the message rules, status label rules, a contract index and assumptions IC-A1 to IC-A5. C49 and C50 were split out of C44 and C40 so that each contract covers one element.

**How it flows to other phases:** contracts carry Phase 8 statuses and feed the Phase 9 keyboard, ARIA and consistency checks.

## 7. Phase 7 — Frontend Architecture

**File:** [phase-7-frontend-architecture.md](phase-7-frontend-architecture.md)

**Description.** Phase 7 describes the repo's code organisation as it actually is, marking every entry as existing or still to add. It maps each page to its file under `app/` and its route group, and says which providers each layout mounts. The wallet adapter is mounted only where payment happens. API organisation follows house rules: the contract for shapes, Server Components for authenticated reads, Server Actions for authenticated mutations, and TanStack Query hooks for public checkout. It lists the hooks still to add and sets performance budgets.

**Who needs it:** every engineer, before writing a file.

**When to reference it:**
- Deciding where a file goes.
- Choosing how a request is made.
- Adding a constant or a hook.
- Checking the code-splitting and lazy-loading plan.

**What it contains:** folder structure; route structure; layouts; providers; feature folders; hooks; utilities; constants; contexts; stores (no global store, with the reason); API organisation; component organisation by layer; shared libraries; assets; naming; code splitting; lazy loading; performance strategy; assumptions FA-A1 to FA-A5.

**How it flows to other phases:** the "to add" items become Phase 8 work. The budgets become Phase 9 performance checks. [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md) verifies the structure exists.

## 8. Phase 8 — Implementation Roadmap

**File:** [phase-8-implementation-roadmap.md](phase-8-implementation-roadmap.md)

**Description.** Phase 8 plans the build from 2026-12-12 to the hard deadline in six half-day sprints, ordered by the judging criteria. It splits shared setup, owned by the coordinating session, from page work, owned by workers. It records the only build status for every flow, page, section and contract. Needs without an endpoint stay **Specified** with what they wait on; nothing is removed.

**Who needs it:** the team lead to plan; every session to pick the next item; QA to see what is ready.

**When to reference it:**
- Starting a session.
- Updating status after a change.
- Weighing a risk.
- Asking what is blocked on the backend.

**What it contains:** development phases D0–D7; priority order; sprints SP1–SP6; milestones M1–M5; dependencies; risks R1–R10; technical debt prevention; testing strategy; deployment readiness; per-feature build status (flows, pages, sections, contracts, No-endpoint needs); assumptions RM-A1 to RM-A3.

**How it flows to other phases:** status moves to **Verified** only after the Phase 9 checks pass. [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md) follows its sprint order.

## 9. Phase 9 — QA Checklist

**File:** [phase-9-qa-checklist.md](phase-9-qa-checklist.md)

**Description.** Part A records the review of the spec itself. It confirms that every published endpoint is used or named as unused with a reason, that every enum value has a state, that every error code has a recovery path and a message rule, and that the scope and no-visual-prescription audit passed. Part B lists 160 numbered checks, grouped by category, that each page passes before it counts as Verified.

**Who needs it:** QA; any engineer finishing a page; the session doing the batch commit.

**When to reference it:**
- Before marking anything Verified.
- Before submission.
- When adding a new endpoint or status, to keep coverage complete.

**What it contains:** contract, state and error coverage; the scope and rule audit; accessibility (Q001–Q032); consistency; responsiveness; scalability; performance; loading; data integrity and money; security and privacy; frontend readiness; developer experience; SEO; maintainability; browser and wallet compatibility; end-to-end scenarios (Q140–Q156); pre-submission (Q157–Q160).

**How it flows to other phases:** it closes the loop on Phases 1–8, and its results update Phase 8 statuses.

## 10. Implementation files in detail

Phases 7 to 9 turn the specification into work.

| File | Use it to | Key parts | Pairs with |
| --- | --- | --- | --- |
| [Phase 7](phase-7-frontend-architecture.md) | Put code in the right place | Route map (§2), providers (§4), hooks to add (§6), API organisation (§11), performance (§18) | [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md) |
| [Phase 8](phase-8-implementation-roadmap.md) | Know what to build next and record progress | Sprints (§3), risks (§6), testing (§8), status (§10) | [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md) |
| [Phase 9](phase-9-qa-checklist.md) | Prove a page is done | Coverage review (Part A), checks Q001–Q160 (Part B) | Phase 8 status updates |
| [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md) | Confirm the repo is ready | Prerequisites, environment, dependencies, testing, workflow | Phase 7 |
| [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md) | Start a build session | Visual Design Hand-off, architecture, sprints, QA, patterns, testing, pre-merge | All phases |

## 11. Reading orders by role

| Role | Order | Why |
| --- | --- | --- |
| New team member | [START_HERE](START_HERE.md) → [README](README.md) → Phase 1 → Phase 3 → Phase 8 | Purpose, structure, then current state |
| Product | Phase 1 → Phase 2 → Phase 3 → Phase 8 §10.5 | Scope, journeys, reachability, what waits on the backend |
| Designer | Phase 1 §15 → Phase 2 → Phase 4 → Phase 5 → Phase 6 | Principles, journeys, then each page's job and states, then behaviour the look must support |
| Frontend engineer | Phase 1 §9 → Phase 3 → Phase 7 → Phase 4 (page) → Phase 5 (its sections) → Phase 6 (its contracts) → [IMPLEMENTATION_PROMPT](IMPLEMENTATION_PROMPT.md) | Rules, routes, code layout, then the page in depth |
| Backend owner | Phase 1 §19 → Phase 3 §16 → Phase 8 §5 and §10.5 → Phase 9 §1 | Every No-endpoint need and every endpoint's use |
| QA | Phase 2 §4–5 → Phase 4 → Phase 9 | Recovery paths, states, checks |
| Accessibility reviewer | Phase 5 (accessibility fields) → Phase 6 → Phase 9 §5 | Requirements, contracts, checks |
| Team lead | Phase 1 → Phase 8 → Phase 9 §19 | Goals, plan and risk, submission readiness |

## 12. Search keywords

| Phase | Search for |
| --- | --- |
| 1 | `V-BR`, North Star, persona, non-goal, `liveEnabled`, minor units, idempotent, attribution, deadline, pinned |
| 2 | `F3`, dust plan, fee cover, `QUOTE_EXPIRED`, `E-`, recovery, `PARTIAL`, `UNMATCHED`, faucet, offline |
| 3 | `P02`, route group, `(dashboard)`, permissions, not found, `noindex`, sitemap, wayfinding, IA-A3 |
| 4 | Required data, loading states, empty states, `IntentStatus`, Open Graph, `notFound()`, server-rendered |
| 5 | `P02-S7`, price hold, safety detail, reuse, coverage matrix, `NEEDS_SOL_FOR_FEES`, announce |
| 6 | `C19`, countdown, alertdialog, radiogroup, keyboard, message rules, `PAY_ERROR_COPY`, status label |
| 7 | `app/(public)`, provider, `use-`, to add, `lib/actions`, `backendFetch`, code splitting, LCP |
| 8 | `SP3`, Scheduled, Specified, In progress, risk, milestone, No-endpoint |
| 9 | `Q0`, axe, WCAG, end-to-end, Definition of Done, contract coverage |

## 13. Build status roll-up

This is a **view over [Phase 8 §10](phase-8-implementation-roadmap.md), never a substitute for it.** Status is recorded only in Phase 8. If these counts and Phase 8 ever disagree, Phase 8 is right and this table is stale. Counts as of 2026-12-12.

| Item | Total | Specified | Scheduled | In progress | Built | Verified | Deferred |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Flows and role homes (Phase 8 §10.1 rows) | 16 | 0 | 6 | 10 | 0 | 0 | 0 |
| Pages and route handlers (§10.2) | 15 | 0 | 15 | 0 | 0 | 0 | 0 |
| Sections (§10.3) | 44 | 2 | 41 | 1 | 0 | 0 | 0 |
| Interaction contracts (§10.4) | 50 | 1 | 39 | 10 | 0 | 0 | 0 |
| No-endpoint needs (§10.5) | 7 | 7 | 0 | 0 | 0 | 0 | 0 |

Notes:

- The flows row counts Phase 8's table rows. Role homes H1 to H5 share one row there.
- "In progress" means the logic in `lib/` exists and is tested, but the page that uses it isn't built yet (Phase 8 RM-A2).
- The three Specified sections and contracts are P08-S2 (password), P09-S3 (user search and filters) and C39 (password form). Each waits on a backend change.
- No item is Deferred and no item was removed.

## 14. Page-to-phase map

Where each page is specified, phase by phase.

| Page | Phase 3 | Phase 4 | Phase 5 sections | Phase 6 contracts | Phase 8 sprint |
| --- | --- | --- | --- | --- | --- |
| P01 Invoice creation | §1, §11 indexed | P01 | P01-S1–S5 | C01–C10 | SP2 |
| P02 Checkout | §1, §11 noindex | P02 | P02-S1–S10, P04-S1–S3 reused | C11–C28 | SP3, SP4 |
| P03 Receipt | §1, §11 noindex | P03 | P03-S1–S5 | C09, C10, C34, C35 | SP4 |
| P04 Wallet preview | §1, §11 indexed | P04 | P04-S1–S4 | C29–C33 | SP4 |
| P05 Sign in | §1 | P05 | P05-S1 | C36 | SP5 |
| P06 Register | §1 | P06 | P06-S1 | C37 | SP5 |
| P07 Dashboard entry | §13 empty route | P07 | — | — | SP5 |
| P08 Profile and settings | §1 | P08 | P08-S1–S4 | C38–C40, C50 | SP5 |
| P09 Users | §1, §9, §10 | P09 | P09-S1–S3 | C41, C42 | SP6 |
| P10 User detail | §1 | P10 | P10-S1–S3 | C43, C44 | SP6 |
| P11 Sign-up stats | §1, §10 | P11 | P11-S1–S3 | C49 | SP6 |
| P12 Not found | §14 | P12 | P12-S1 | — | SP1 |
| P13 Server error | §14 | P13 | P13-S1 | C11 | SP1 |
| All pages | §12 wayfinding | Cross-cutting | X-S1–X-S3 | C45–C48 | SP1 |

The contract ranges are a guide. Each contract's Dependencies row in Phase 6 is authoritative.

## 15. Flow-to-page map

| Flow | Pages | Phase 2 | Key endpoints |
| --- | --- | --- | --- |
| F1 Create an invoice | P01 | §1 F1 | `POST /api/invoices`, `GET /api/fx` |
| F2 Share an invoice | P01, P02 | §1 F2 | `GET /api/pay/{id}/links` |
| F3 Pay with one token | P02 | §1 F3 | `POST /api/pay/{id}/scan`, `/quotes`, `/payments`, `GET /status` |
| F4 Dust plan | P02 | §1 F4 | `POST /api/pay/{id}/plan`, `/quotes/batch` |
| F5 Wallet preview | P04, P02 | §1 F5 | `POST /api/preview/scan`, `/plan` |
| F6 Receipt | P03 | §1 F6 | `GET /api/receipts/{id}` |
| S1 Wallet connect | P02 | §3 S1 | `POST /api/rpc/{network}` |
| S2 Safety detail | P02, P04 | §3 S2 | `GET /api/tokens/{mint}/safety`, `/cost` |
| S3 FX and limits | P01 | §3 S3 | `GET /api/fx`, `GET /api/invoices/limits` |
| S4 Register | P06 | §3 S4 | `POST /api/auth/register` via R2 |
| S5 Sign in and out | P05, P08 | §3 S5 | `POST /api/auth/login` via R1 |
| S6 Edit profile | P08 | §3 S6 | `GET /api/users/me`, `PATCH /api/users/{id}` |
| S7 Admin | P09, P10, P11 | §3 S7 | `/api/users*`, `/api/stats/users/*` |
| S8 Server status | P01, P02 | §3 S8 | `GET /api/health` |
| S9 Not found, error, offline | P12, P13, all | §3 S9 | — |

## 16. Sprint-to-item map

From [Phase 8 §3](phase-8-implementation-roadmap.md). Phase 8 is authoritative if this differs.

| Sprint | Window (UTC) | Items |
| --- | --- | --- |
| SP1 | 12 Dec | Shared setup (D0), P12, P13, X-S1–X-S3, C09, C10, C45–C48 |
| SP2 | 13 Dec AM | P01, F1, F2, S3, S8, C01–C08 |
| SP3 | 13 Dec PM | P02 for one token, F3, S1, S2, C11–C16, C18–C20, C22–C27 |
| SP4 | 14 Dec AM | P02 dust plan, P03, P04, F4–F6, C17, C21, C28–C35 |
| SP5 | 14 Dec PM | Submission-critical QA, P05–P08, S4–S6, C36–C38, C40, C50 |
| SP6 | 15 Dec | P09–P11, S7, C41–C44, C49, demo video, deploy, submit |
