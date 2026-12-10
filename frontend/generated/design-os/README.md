# AnyPay Design OS — README

*v1.0 · 5 Dec 2026 · 16 files · Fifth-generation spec*

## What this is (30 seconds)

A Design Operating System for **AnyPay**, a consumer payments product on Solana built for the CoinGecko × Solana *Long Tail* hackathon (Consumer Apps track).

A vendor names a price in naira (or USD, EUR, GBP). A buyer pays with any token in their wallet. The vendor receives at least the invoiced amount in USDC, and a receipt is issued only after the server confirms the payment on-chain.

The OS turns that idea into an unambiguous specification across nine phases plus a backend phase. It defines **what the product does** — users, journeys, pages, sections, interactions, data, architecture, roadmap and QA. It deliberately **does not define how anything looks**: colour, type, layout and motion are decided when each page is built, with the owner.

## Quick start

- New here? Read [START_HERE.md](START_HERE.md).
- Building? Paste [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md) into a coding session and follow [Phase 8](phase-8-implementation-roadmap.md).
- Checking? Use [Phase 9](phase-9-qa-checklist.md).

---

## Complete file listing

### Core phases (10 files)

| File | Purpose |
|---|---|
| [phase-1-product-vision.md](phase-1-product-vision.md) | Vision, problem in computational frames, goals, personas, jobs, five generations, business rules, invariants, metrics, constraints, principles, non-goals |
| [phase-2-experience-maps.md](phase-2-experience-maps.md) | 19 flows (F-01…F-19) and role homes, each with intent, journey, failures, recovery and system behaviour |
| [phase-3-information-architecture.md](phase-3-information-architecture.md) | Sitemap (P-01…P-14), external endpoints (E-01…E-06), permissions, taxonomy, labelling, filtering, SEO, fallbacks |
| [phase-4-page-blueprints.md](phase-4-page-blueprints.md) | Functional blueprint for each of 14 pages, including every state |
| [phase-5-section-blueprints.md](phase-5-section-blueprints.md) | 34 sections, one job each, behaviour only |
| [phase-6-interaction-contracts.md](phase-6-interaction-contracts.md) | 32 interaction contracts (IC-01…IC-32) |
| [phase-7-frontend-architecture.md](phase-7-frontend-architecture.md) | Folders, routes, layouts, providers, hooks, constants, API organisation, performance |
| [phase-7b-backend-architecture.md](phase-7b-backend-architecture.md) | Modules, Prisma model, money boundary, endpoint catalogue, pipelines, external clients, security, tests, deployment |
| [phase-8-implementation-roadmap.md](phase-8-implementation-roadmap.md) | Dev phases, daily sprint, milestones, risks, testing, readiness, build status of every feature |
| [phase-9-qa-checklist.md](phase-9-qa-checklist.md) | 155 functional QA items in 15 categories |

**Why 7b:** the master prompt covers only frontend architecture. AnyPay's invariants live on the server, and the host repos' `CLAUDE.md` files override the master prompt, so the backend has its own phase.

### Navigation documents (6 files)

| File | Purpose |
|---|---|
| [START_HERE.md](START_HERE.md) | Friendly entry point and quick reference |
| [README.md](README.md) | This overview |
| [DESIGN-OS-COMPLETE.md](DESIGN-OS-COMPLETE.md) | Master index: every deliverable, cross-references, what is and isn't included |
| [ARTIFACT_INDEX.md](ARTIFACT_INDEX.md) | Deep index per phase: who needs it, when, keywords, build-status roll-up |
| [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md) | Environment and repo verification before building |
| [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md) | Self-contained prompt synthesizing all phases into engineering actions |

---

## How to use it, by role

### Product
Start with [Phase 1](phase-1-product-vision.md). The five generations (§9), business rules (§10) and invariants (§11) are the contract with everyone else. Change scope only by naming the feature; record progress only in [Phase 8](phase-8-implementation-roadmap.md).

### Design
Read [Phase 2](phase-2-experience-maps.md) for journeys and emotional state, [Phase 3](phase-3-information-architecture.md) for terminology, and [Phase 4](phase-4-page-blueprints.md)–[Phase 6](phase-6-interaction-contracts.md) for what each page, section and element must do. The visual design is yours to decide at build time, per page, through the repo's `pagecraft` skill, with owner approval.

### Engineering
Frontend: [Phase 7](phase-7-frontend-architecture.md). Backend: [Phase 7b](phase-7b-backend-architecture.md). Then [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md). The money boundary ([7b §3](phase-7b-backend-architecture.md)) and the verification pipeline ([7b §5](phase-7b-backend-architecture.md)) are the highest-risk code.

### QA
[Phase 9](phase-9-qa-checklist.md). Section A (invariants) and Section B (hackathon compliance) are the items that can lose the competition.

---

## Key statistics

| Measure | Value |
|---|---|
| Phases | 9 + Phase 7b |
| Generations specified | 5 (G1–G5) |
| Flows | 19 + role homes |
| Pages | 14 |
| Sections | 34 |
| Interaction contracts | 32 |
| Business rules | 16 |
| Invariants | 12 |
| QA items | 155 |
| Hackathon build window (D1) | 1 week, 5–11 Dec 2026 |
| Hard deadline | 15 Dec 2026, 23:59:59 UTC |

---

## The five generations

| Gen | Shift | Build status (D1) |
|---|---|---|
| G1 — knows the price | Invoice → quote → settle → verify → receipt | Scheduled |
| G2 — knows the route | Routed-cost ranking; multi-token top-up | Ranking Scheduled; top-up Deferred |
| G3 — knows the vendor | Wallet sign-in, ledger, pay links | Deferred (Blink already in G1) |
| G4 — knows the settlement | Splits, refunds, statements, cash-out | Deferred |
| G5 — knows the counterparty | Machine payments, portable receipts | Deferred |

Details: [Phase 1 §9](phase-1-product-vision.md), [Phase 8 §10](phase-8-implementation-roadmap.md).

---

## Getting started (5 minutes)

1. **Minute 1:** [Phase 1 §3](phase-1-product-vision.md) — the problem as symptom, diagnosis, fix, result.
2. **Minute 2:** [Phase 1 §10–§11](phase-1-product-vision.md) — rules and invariants.
3. **Minute 3:** [Phase 3 §1](phase-3-information-architecture.md) — the sitemap.
4. **Minute 4:** [Phase 8 §3–§4](phase-8-implementation-roadmap.md) — this week's plan and milestones.
5. **Minute 5:** [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md) — confirm your environment.

---

## Design OS philosophy

- **No ambiguity.** Every page, section and contract has an ID, and every later phase traces to an earlier one.
- **No reinvention.** Host conventions win: Base UI primitives, TanStack Query, generated contracts, layered NestJS, constants in one place.
- **Production-ready.** States, failures and recovery are specified, not left to improvisation.
- **Behaviour, not appearance.** The OS never prescribes colour, type, layout, placement, imagery or motion.
- **Scope preservation.** Unbuilt is a status, not a deletion. Features leave the spec only on an explicit instruction naming them.
- **Prove, don't promise.** The product's own first principle shapes the spec: nothing is paid until the chain says so.

---

## Sources of truth

| Topic | Authority |
|---|---|
| Hackathon rules | `docs/TEAM_BRIEFING.md` |
| Product behaviour | This design OS |
| Code conventions | `frontend/.claude/CLAUDE.md`, `backend/.claude/CLAUDE.md` |
| Look and feel | Decided per page at build time |

## Version

v1.0 — 5 Dec 2026 — first full generation of the set, from the approved fifth-generation spec. Lives in `frontend/generated/design-os/`, tracked in git so the whole team can read it (owner decision, 5 Dec). Regeneration merges; nothing specified is removed without instruction.
