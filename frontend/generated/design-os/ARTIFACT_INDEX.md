# AnyPay Design OS — Artifact Index

*v1.0 · 5 Dec 2026 · Fifth-generation spec · 16 files · Companion to [DESIGN-OS-COMPLETE](DESIGN-OS-COMPLETE.md), [README](README.md), [START_HERE](START_HERE.md)*

A detailed index of every artifact in this design OS: what each one holds, who needs it, when to open it, and how it feeds the next. Build status shown here is a **read-only view** of [Phase 8](phase-8-implementation-roadmap.md); Phase 8 stays the only place status is recorded.

---

## Table of Contents

1. [How to Read This Index](#1-how-to-read-this-index)
2. [The ID System](#2-the-id-system)
3. [Phase 1 — Product Vision](#3-phase-1--product-vision)
4. [Phase 2 — Experience Maps](#4-phase-2--experience-maps)
5. [Phase 3 — Information Architecture](#5-phase-3--information-architecture)
6. [Phase 4 — Page Blueprints](#6-phase-4--page-blueprints)
7. [Phase 5 — Section Blueprints](#7-phase-5--section-blueprints)
8. [Phase 6 — Interaction Contracts](#8-phase-6--interaction-contracts)
9. [Phase 7 — Frontend Architecture](#9-phase-7--frontend-architecture)
10. [Phase 7b — Backend Architecture](#10-phase-7b--backend-architecture)
11. [Phase 8 — Implementation Roadmap](#11-phase-8--implementation-roadmap)
12. [Phase 9 — Quality Assurance](#12-phase-9--quality-assurance)
13. [Implementation Files (Phases 7–9) in Detail](#13-implementation-files-phases-79-in-detail)
14. [Ancillary Documents](#14-ancillary-documents)
15. [Reading Orders by Role](#15-reading-orders-by-role)
16. [Search Keywords](#16-search-keywords)
17. [Build Status Roll-up (view of Phase 8)](#17-build-status-roll-up-view-of-phase-8)
18. [Dependency Graph](#18-dependency-graph)

---

## 1. How to Read This Index

Each phase entry below has five parts:

- **Description:** what the artifact is and why it exists.
- **Who needs it:** the roles that read it.
- **When to reference it:** the situations that send you there.
- **What it contains:** its major sections.
- **Flows to:** the phases that depend on it.

The set contains 16 files: the nine master-prompt phases, one added phase (7b, backend), and six ancillary documents. Phase 7b exists because the master prompt only specifies frontend architecture, while AnyPay's invariants are enforced on the server.

---

## 2. The ID System

Every phase defines or uses stable IDs. Trace any rule end to end by searching for its ID.

| Prefix | Meaning | Defined in | Count |
|---|---|---|---|
| `G1`–`G5` | Product generations (price, route, vendor, settlement, counterparty) | Phase 1 §9 | 5 |
| `PER-*` | Personas (V, B, J, M, O) | Phase 1 §7 | 5 |
| `JTBD-*` | Jobs to be done | Phase 1 §8 | 9 |
| `BR-*` | Business rules | Phase 1 §10 | 16 |
| `INV-*` | Testable invariants | Phase 1 §11 | 12 |
| `DX1`–`DX4` | Diagnoses (conversion, commitment, quality, verification) | Phase 1 §3 | 4 |
| `F-*` | Flows | Phase 2 | 19 |
| `RH-*` | Role homes | Phase 2 | 6 |
| `P-*` | Pages | Phase 3 | 14 |
| `E-*` | Non-page external endpoints | Phase 3 | 6 |
| `S-*` | Sections (`S-X.*` shared) | Phase 5 | 34 |
| `IC-*` | Interaction contracts | Phase 6 | 32 |
| `M*` | Milestones | Phase 8 §4 | 7 |
| `T-*` | Deferral revisit triggers | Phase 8 §10 | 4 |
| `QA-*` | QA items | Phase 9 | 155 |

---

## 3. Phase 1 — Product Vision

**File:** [phase-1-product-vision.md](phase-1-product-vision.md)

**Description.** The single source of truth for what AnyPay is and why. It frames the problem as symptom → diagnosis → fix → result in computational terms, then defines the five generations, the personas, the business rules and the twelve invariants every later phase must honour. It is the reference whenever a later decision needs justifying. Hackathon rules defer to `docs/TEAM_BRIEFING.md`.

**Who needs it.** Everyone; first read for product, engineering, QA and the demo author.

**When to reference it.**
- Deciding whether a feature belongs (non-goals, generations).
- Writing README, pitch or demo copy (value proposition, positioning).
- Writing a test for a money rule (invariants, business rules).
- Settling a conflict between phases (governance).

**What it contains.** Business vision · product purpose · the problem in computational frames · business goals BG-1…BG-5 · value proposition · competitive positioning (Paystack, Stripe, Solana Pay, Builder Kit recipe) · personas · JTBD · the five generations · business rules · invariants · metrics and North Star (verified payments) · governance · platform constraints · principles · implementation philosophy · non-goals · scalability · assumptions A1–A4.

**Flows to.** Every phase. Phase 2 maps each JTBD to flows; Phase 9 tests each invariant.

---

## 4. Phase 2 — Experience Maps

**File:** [phase-2-experience-maps.md](phase-2-experience-maps.md)

**Description.** Nineteen journeys, defined before any page exists. Each map states intent, trigger, entry points, journey, decisions, emotional state, failure and recovery paths, system behaviour, completion criteria and dependencies. It is where edge cases from the brief (expiry, partial, duplicate, outage) become defined behaviour.

**Who needs it.** Product, frontend and backend engineers, QA, demo author.

**When to reference it.**
- Implementing any user-facing behaviour or its failure path.
- Writing E2E scenarios.
- Scripting the demo (F-01 → F-05 → F-02 → F-03 → F-04).

**What it contains.** Flow index · F-01…F-19 · role homes RH-V1, RH-V3, RH-B, RH-J, RH-M, RH-O.

**Flows to.** Phase 3 (pages per flow), Phase 4 (states), Phase 9 section C.

---

## 5. Phase 3 — Information Architecture

**File:** [phase-3-information-architecture.md](phase-3-information-architecture.md)

**Description.** Structure and reachability: fourteen pages in two route groups, `(public)` and `(vendor)`, plus six external endpoints for Blinks, Solana Pay, machine payers and receipt verification. It defines permissions, the user-facing vocabulary, labelling conventions, fallbacks and SEO indexing. It says nothing about on-screen chrome.

**Who needs it.** Frontend engineers, backend engineers (permissions, projections), copywriters, QA.

**When to reference it.**
- Creating a route or deciding its access.
- Naming anything the user sees (taxonomy, statuses).
- Handling unknown IDs, foreign vendor resources or missing sessions.

**What it contains.** Sitemap · external endpoints · navigation hierarchy · role-based navigation · permissions · content taxonomy · labelling · cross-linking · filtering (vendor only) · SEO · wayfinding · empty and fallback routes · future expansion · omitted example pages.

**Flows to.** Phase 4 (one blueprint per page), Phase 7 (route tree), Phase 7b (projections and auth).

---

## 6. Phase 4 — Page Blueprints

**File:** [phase-4-page-blueprints.md](phase-4-page-blueprints.md)

**Description.** A functional blueprint per page: purpose, business and user objectives, primary tasks in the user's words, required data, permissions, device needs and every state. It names the endpoints each page depends on and the rendering approach. It never describes what a page shows or where.

**Who needs it.** Frontend engineers, QA, whoever runs the per-page visual concept at build time.

**When to reference it.**
- Starting a page (read alongside its sections in Phase 5).
- Checking state coverage before marking a page Built.

**What it contains.** P-01…P-14 · assumptions.

**Flows to.** Phase 5 (sections), Phase 6 (contracts listed per page), Phase 9 section D.

---

## 7. Phase 5 — Section Blueprints

**File:** [phase-5-section-blueprints.md](phase-5-section-blueprints.md)

**Description.** Each page broken into sections with one job each, including three shared sections (attribution, network disclosure, outage notice). Each section lists responsibilities, data, interaction model, device needs, accessibility, states, reuse potential and technical notes.

**Who needs it.** Frontend engineers building feature folders, accessibility reviewers.

**When to reference it.**
- Implementing a feature component.
- Deciding whether something belongs in `components/common/` (reuse potential).

**What it contains.** S-X.1…S-X.3 · S-01.* … S-12.*.

**Flows to.** Phase 6 (contracts per section), Phase 7 (feature folders).

---

## 8. Phase 6 — Interaction Contracts

**File:** [phase-6-interaction-contracts.md](phase-6-interaction-contracts.md)

**Description.** Behaviour for every interactive element: inputs, states, accessibility, keyboard, ARIA, pattern, validation, loading, errors, content rules, do and don't. Money inputs, wallet connection, token selection, the 60-second countdown, sign-and-pay and status tracking are the most safety-critical.

**Who needs it.** Frontend engineers, accessibility reviewers, QA.

**When to reference it.**
- Building or reviewing any control.
- Writing component tests (selector semantics, countdown announcements, disabled reasons).

**What it contains.** IC-01…IC-32 grouped as money and identity inputs, wallet, checkout, proof, pay links, vendor workspace, system.

**Flows to.** Phase 7 (hooks per contract), Phase 9 sections G and I.

---

## 9. Phase 7 — Frontend Architecture

**File:** [phase-7-frontend-architecture.md](phase-7-frontend-architecture.md)

**Description.** Code organisation for `frontend/`, reconciled with `frontend/.claude/CLAUDE.md`. It maps every page, section and contract to a path, and defines providers, hooks, utilities, constants, API organisation, code splitting and performance budgets.

**Who needs it.** Frontend engineers; reviewers checking placement.

**When to reference it.**
- Creating any file in `frontend/`.
- Adding a hook, constant or provider.
- Checking a bundle or performance budget.

**What it contains.** Host conventions applied · folder structure · route rendering table · layouts · providers · hooks · utilities · constants · contexts and stores · API organisation · component organisation · shared libraries · assets · naming · code splitting · performance.

**Flows to.** Phase 8 (sprint tasks), [IMPLEMENTATION_PROMPT](IMPLEMENTATION_PROMPT.md), [SETUP-CHECKLIST](SETUP-CHECKLIST.md).

---

## 10. Phase 7b — Backend Architecture

**File:** [phase-7b-backend-architecture.md](phase-7b-backend-architecture.md)

**Description.** The added phase. It follows `backend/.claude/CLAUDE.md` (controller → service → repo → Prisma) and defines the module map, the Prisma data model across all five generations, the single decimal → `BigInt` boundary, the endpoint catalogue, the scan/quote/verification pipelines, external clients with cache TTLs, security, testing and deployment.

**Who needs it.** Backend engineers; frontend engineers for endpoint shapes; QA for invariant tests.

**When to reference it.**
- Adding a model, module, endpoint or external call.
- Implementing the verifier or quote engine.
- Checking which error codes exist.

**What it contains.** Module map · data model · money boundary · endpoint catalogue · error codes · pipelines (scan, quote, verification) · external clients · security · testing · deployment · assumptions.

**Flows to.** Phase 7 (contract via `pnpm openapi` → `pnpm contract`), Phase 8, Phase 9 sections A, J, K.

---

## 11. Phase 8 — Implementation Roadmap

**File:** [phase-8-implementation-roadmap.md](phase-8-implementation-roadmap.md)

**Description.** The only place build status lives. It sets five development phases (D1 hackathon core through D5 counterparty), the D1 priority order, a day-by-day sprint for 5–11 Dec, milestones M1–M7, dependencies, risks, debt prevention, testing and deployment readiness, and a status for every flow, page, section, contract and backend module.

**Who needs it.** Team lead, everyone planning a day's work.

**When to reference it.**
- Morning planning; end-of-day status updates.
- Deciding whether to pull a Deferred item forward (trigger T-D1).

**What it contains.** Dev phases · priority · sprint table · milestones · dependencies · risks · debt prevention · testing · deployment readiness · build status tables.

**Flows to.** Phase 9 (items apply once Scheduled or later), [ARTIFACT_INDEX §17](#17-build-status-roll-up-view-of-phase-8).

---

## 12. Phase 9 — Quality Assurance

**File:** [phase-9-qa-checklist.md](phase-9-qa-checklist.md)

**Description.** 155 functional QA items across fifteen categories, from money invariants and hackathon compliance to WCAG 2.2 AA, devices, security and maintainability. A feature becomes Verified only when every item that applies to it passes.

**Who needs it.** QA, every engineer before marking a feature Verified, team lead before submission.

**When to reference it.**
- Before merging (L), before deploying (F, J, K), before submitting (B).

**What it contains.** A invariants · B compliance · C flows · D states · E errors · F performance · G accessibility · H devices · I consistency · J security · K operations · L developer experience · M SEO · N cross-browser · O maintainability.

**Flows to.** Phase 8 statuses (Built → Verified).

---

## 13. Implementation Files (Phases 7–9) in Detail

| Need | Phase 7 | Phase 7b | Phase 8 | Phase 9 |
|---|---|---|---|---|
| Where code goes | §2 folder structure | §1 module map | — | O01–O02 |
| Data shapes | §10 via contract | §2 models, §4 endpoints | — | A15, L03 |
| Money rules | §7 `lib/money` | §3 boundary | Risk: float creep | A13–A14 |
| Quote and expiry | §5 reducer, §7 quote-clock | §5 quote pipeline | Sun 7 | A02, C18–C19 |
| Verification | — | §5 verification, worker + schedule sweep | Sun 7, Mon 8 | A01, A04–A05, K01–K02 |
| External data | — | §6 clients, TTLs | Risk: 429 | F09–F10 |
| Blinks | §2 conditional route handlers | §4 actions endpoints | Tue 9 | C13–C14, J06 |
| Performance | §15–§16 | — | — | F01–F11 |
| Testing | — | §8 | §8 | L07 |

---

## 14. Ancillary Documents

| File | Purpose |
|---|---|
| [START_HERE.md](START_HERE.md) | Entry point and three-step workflow |
| [README.md](README.md) | Five-minute overview, roles, statistics |
| [DESIGN-OS-COMPLETE.md](DESIGN-OS-COMPLETE.md) | Master index, cross-references, inclusions |
| [ARTIFACT_INDEX.md](ARTIFACT_INDEX.md) | This file |
| [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md) | Verify the host repos and environment before building |
| [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md) | Self-contained build prompt synthesising all phases |

---

## 15. Reading Orders by Role

| Role | Order |
|---|---|
| Team lead / product | 1 → 2 → 8 → 9 (B) |
| Frontend engineer | 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → SETUP-CHECKLIST → IMPLEMENTATION_PROMPT |
| Backend engineer | 1 (§9–§11) → 2 → 7b → 8 → 9 (A, J, K) → SETUP-CHECKLIST |
| QA | 1 (§11) → 2 → 4 → 6 → 9 |
| Demo / README author | 1 (§5–§6) → 2 (F-01…F-05) → 8 (M6) → 9 (B) |
| Accessibility reviewer | 5 → 6 → 9 (G) |
| Newcomer | START_HERE → README → 1 |

---

## 16. Search Keywords

| Phase | Keywords |
|---|---|
| 1 | vision, persona, Lagos vendor, JTBD, generation, invariant, business rule, North Star, non-goal |
| 2 | flow, journey, failure path, recovery, Blink, preview, faucet, expiry, top-up, SIWS, refund, 402 |
| 3 | sitemap, route group, permissions, taxonomy, status wording, noindex, fallback, 404 |
| 4 | page, objective, primary tasks, loading, empty, error, success state |
| 5 | section, attribution, network disclosure, outage, token options, locked quote |
| 6 | contract, ARIA, keyboard, validation, countdown, sign & pay, radio group |
| 7 | folder, provider, hook, constants, lib/money, code splitting, budget |
| 7b | Prisma, module, endpoint, error code, BigInt boundary, Jupiter, CoinGecko, verifier, Vercel Schedules |
| 8 | sprint, milestone, risk, status, Deferred, trigger |
| 9 | QA, WCAG 2.2, compliance, performance, security, cross-browser |

---

## 17. Build Status Roll-up (view of Phase 8)

*Snapshot of [Phase 8 §10](phase-8-implementation-roadmap.md) as of 5 Dec 2026. If this table and Phase 8 disagree, Phase 8 is correct. Nothing is Built yet.*

### By generation

| Gen | Scheduled | Deferred | Trigger |
|---|---|---|---|
| G1 — price | All G1 flows, pages, sections and contracts | — | — |
| G2 — route | Routed premium (S-02.3, IC-07, cost endpoint) | Top-up: F-08, S-02.6, IC-14 | T-D3 |
| G3 — vendor | Blink (part of G1) | SIWS, ledger, pay links, events | T-D3 |
| G4 — settlement | — | Splits, refunds, statements; cash-out | after G3; T-PR |
| G5 — counterparty | — | Portable receipts, verifier, machine payments | T-D1 / after G4; T-X4 |

### By artifact type

| Type | Total | Scheduled | Deferred | Built | Verified |
|---|---|---|---|---|---|
| Flows | 19 | 8 | 11 | 0 | 0 |
| Pages | 14 | 5 | 9 | 0 | 0 |
| Sections | 34 | 16 | 18 | 0 | 0 |
| Interaction contracts | 32 | 18 | 14 | 0 | 0 |

### Milestones

| ID | Milestone | Date |
|---|---|---|
| M1 | Invoice exists | 5 Dec |
| M2 | Long tail visible | 6 Dec |
| M3 | Devnet paid | 7 Dec |
| M4 | Mainnet path proven | 8 Dec |
| M5 | Every surface (Blink + QR) | 9 Dec |
| M6 | Judge-ready | 10 Dec |
| M7 | Submitted | 11 Dec |

---

## 18. Dependency Graph

```
Phase 1 (vision, rules, invariants)
   └─> Phase 2 (flows)
         └─> Phase 3 (pages, access)
               └─> Phase 4 (page blueprints)
                     └─> Phase 5 (sections)
                           └─> Phase 6 (contracts)
                                 ├─> Phase 7  (frontend code)
                                 └─> Phase 7b (backend code) ──contract──> Phase 7
                                        └─> Phase 8 (roadmap, status)
                                               └─> Phase 9 (QA → Verified)
Ancillary: START_HERE, README, DESIGN-OS-COMPLETE, ARTIFACT_INDEX, SETUP-CHECKLIST, IMPLEMENTATION_PROMPT → all phases
```

*Version v1.0 · 5 Dec 2026.*
