# AnyPay Design OS

Version 1.0 · 2026-12-12

Entry: [START_HERE.md](START_HERE.md) · Index: [DESIGN-OS-COMPLETE.md](DESIGN-OS-COMPLETE.md) · Deep index: [ARTIFACT_INDEX.md](ARTIFACT_INDEX.md) · Setup: [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md) · Build: [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md)

---

## What this is (30 seconds)

AnyPay turns a fiat-priced invoice (NGN, USD, EUR or GBP) into a checkout that accepts any priced Solana token and settles in USDC. The server verifies each payment on-chain and issues a receipt.

This design OS is AnyPay's complete frontend specification, in nine phases. It runs from product vision to the QA checklist and is written against the real backend contract.

**It defines what the product does, not how it looks.** It covers users, flows, information, data, behaviour and architecture. Colour, type, layout, placement, imagery and motion are left to the build: each page gets a visual concept, the owner approves it, and only then is the page built.

## Quick start

- **New here:** read [START_HERE.md](START_HERE.md).
- **Building a page:** copy [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md) into a new session and follow [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md).
- **Checking progress:** open [Phase 8 §10](phase-8-implementation-roadmap.md) for the build status of every flow, page, section and contract.

## Files

### Phases 1–9

| File | What it holds |
| --- | --- |
| [phase-1-product-vision.md](phase-1-product-vision.md) | Vision, purpose, goals, personas (Merchant, Buyer, Evaluator, Account holder, Admin), jobs to be done, 21 business rules, metrics, North Star, governance, constraints, principles, non-goals, assumptions |
| [phase-2-experience-maps.md](phase-2-experience-maps.md) | Flows F1–F6, role homes H1–H5, supporting flows S1–S9, the error recovery catalogue for every `PayErrorCode`, `FieldErrorReason` and wallet error, and the status lifecycle |
| [phase-3-information-architecture.md](phase-3-information-architecture.md) | Page registry P01–P13, route handlers R1–R2, sitemap, navigation tiers, permissions, taxonomy, labels, cross-links, search, filters, SEO, wayfinding, empty and fallback routes, future expansion |
| [phase-4-page-blueprints.md](phase-4-page-blueprints.md) | One blueprint per page: purpose, objectives, tasks, required data by endpoint, permissions, networks, device needs, loading, empty, error and success states |
| [phase-5-section-blueprints.md](phase-5-section-blueprints.md) | 44 sections, each with one job: responsibilities, data, interaction model, accessibility, states, reuse, plus a state coverage matrix |
| [phase-6-interaction-contracts.md](phase-6-interaction-contracts.md) | 50 contracts (C01–C50) covering inputs, states, keyboard, ARIA, validation, errors and content rules, plus message rules and status label rules |
| [phase-7-frontend-architecture.md](phase-7-frontend-architecture.md) | Folder and route structure, layouts, providers, feature folders, hooks (existing or still to add), constants, API organisation, components by layer, splitting and performance |
| [phase-8-implementation-roadmap.md](phase-8-implementation-roadmap.md) | Development phases D0–D7, priority order, sprints SP1–SP6, milestones, dependencies, risks, testing, deployment readiness, per-feature build status |
| [phase-9-qa-checklist.md](phase-9-qa-checklist.md) | System review (contract, state, error and scope coverage) and 160 build checks (Q001–Q160) |

### Supporting files

| File | What it holds |
| --- | --- |
| [START_HERE.md](START_HERE.md) | Entry point and quick reference |
| [README.md](README.md) | This overview |
| [DESIGN-OS-COMPLETE.md](DESIGN-OS-COMPLETE.md) | Master index and summary of every deliverable |
| [ARTIFACT_INDEX.md](ARTIFACT_INDEX.md) | Deep descriptions, reading orders, search keywords, build status roll-up |
| [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md) | Prerequisites, environment, dependencies, testing and workflow setup |
| [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md) | The nine phases turned into one self-contained build prompt |

## How to use it by role

### Product

- Product scope is set in [Phase 1](phase-1-product-vision.md): goals, business rules and non-goals.
- Check that journeys match intent in [Phase 2](phase-2-experience-maps.md).
- Phase 8 §10.5 tracks the needs that wait on the backend. Each one is a decision for the backend owner.
- Removing a specified feature needs an explicit instruction that names it.

### Designers

- Each page's job and states are in [Phase 4](phase-4-page-blueprints.md) and [Phase 5](phase-5-section-blueprints.md). The visual concept is yours, made at build time and approved by the owner.
- [Phase 6](phase-6-interaction-contracts.md) sets the behaviour the look must support: keyboard, focus, announcements and error recovery.
- Every UI question put to the owner is logged in `docs/owner-decisions.md`.

### Engineers

- Start with [Phase 7](phase-7-frontend-architecture.md) for where code goes, then the page's Phase 4 blueprint and the Phase 6 contracts it cites.
- Data comes only from `@/lib/contract`, and the backend owns every price, ranking, safety level and status.
- Follow [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md) and the sprint order in [Phase 8](phase-8-implementation-roadmap.md).

### QA

- [Phase 9](phase-9-qa-checklist.md) Part A records the coverage review already run on the spec. Part B is the checklist each page passes before it counts as Verified.
- The end-to-end scenarios (Q140–Q156) cover the Definition of Done path on devnet.

## Key statistics

These are counts of what the spec defines. They are outputs, not targets.

| Item | Count |
| --- | --- |
| Phases | 9 |
| Personas | 5 |
| Business rules | 21 |
| Primary flows / role homes / supporting flows | 6 / 5 / 9 |
| Pages | 13 (P01–P13), plus 2 frontend route handlers |
| Sections | 44 |
| Interaction contracts | 50 |
| `PayErrorCode` recovery paths | 13 |
| QA items | 160 |
| No-endpoint needs | 7 |
| Timeline | under one week: 6 half-day sprints, hard deadline 15 Dec 2026 23:59:59 UTC |

## Getting started (5 minutes)

1. **Minute 1:** read [Phase 1 §1–2](phase-1-product-vision.md): the vision and the four capabilities AnyPay leads with.
2. **Minute 2:** scan the [Phase 3 page registry](phase-3-information-architecture.md): 13 pages, their routes and who reaches them.
3. **Minute 3:** read [Phase 2 F3](phase-2-experience-maps.md), paying with one token. It is the heart of the product.
4. **Minute 4:** open [Phase 8 §3](phase-8-implementation-roadmap.md) for the sprint plan and [§10](phase-8-implementation-roadmap.md) for what is already in progress.
5. **Minute 5:** open [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md). That is the hand-off into building.

## Philosophy

- **No ambiguity.** Every page names the endpoints it reads and writes. Every status, error code and role comes verbatim from the backend. Every state has a defined behaviour.
- **No reinvention.** The spec reuses what the repo already has: the pay flow state machines, money and wallet logic, hooks, Server Actions and copy constants in `lib/`. Phase 7 marks each piece as existing or still to add.
- **Production-ready.** Every item is traceable from a business rule to a flow, page, section and contract, then to a sprint and a QA check.
- **Scope is preserved.** Status lives in Phase 8. An item that isn't built yet is Specified or Scheduled; it is never deleted.
- **The look is decided at build time.** Nothing here prescribes colour, type, layout, placement, imagery or motion.

## Source and regeneration

- Seed prompt: [`design-os/MASTER_PROMPT_COMPLETE.md`](../../design-os/MASTER_PROMPT_COMPLETE.md).
- Sources of truth, in order: `../backend/openapi.json`, `lib/contract/`, the Prisma schema and backend enums, then `docs/TEAM_BRIEFING.md`.
- Regenerating merges into this folder. Every page, section, contract, flow and state survives, carrying its Phase 8 status.
- The folder is tracked in git through the `!/generated/design-os/` exception in `.gitignore`.

## Decisions this spec made

Each of these is explained where it is defined.

| Decision | Why | Where |
| --- | --- | --- |
| No account is needed to invoice or to pay | `POST /api/invoices` is public and invoices aren't owned by a user | Phase 1 §6 |
| The wallet preview is its own page and is also reachable from the checkout | Judges need a home for it; the preview plan takes a fiat amount, not an invoice | Phase 3 §1 |
| Admin pages return not-found to non-admins | Doesn't reveal that the route exists | Phase 3 §5 |
| Buyer-facing copy says "bill", merchant-facing copy says "invoice" | Matches each persona's language; never "intent" | Phase 3 §7 |
| The countdown follows the server clock | A device clock that is off would make the price hold wrong | Phase 2 F3 |
| The countdown is announced at 30 s and 10 s only | Time pressure stays perceivable without flooding screen readers | Phase 6 C19 |
| Dust plan legs are sent in turn, never in parallel | A later leg must never land if an earlier one failed | Phase 2 F4 |
| The wallet adapter loads only where payment happens | Keeps the bundle off account and admin pages | Phase 7 |
| No global store | Server state lives in TanStack Query, and the rest lives in local state and URL params | Phase 7 §10 |
| Admin and account pages come after the submission-critical work | No judging criterion depends on them; they stay Scheduled, not deferred | Phase 8 §2 |

## Glossary

| Term | Meaning |
| --- | --- |
| Bill / invoice | One `PaymentIntent`: a fiat amount, a USDC target and a destination wallet |
| Quote | A price locked for one wallet and one token for 60 s |
| Price hold | The user-facing name for the quote's lock and countdown |
| Dust plan | Up to three tokens (two on devnet) paying one bill together |
| Leg | One token's part of a dust plan |
| Fee cover | AnyPay pays the network fee and the buyer repays it in USDC in the same transaction |
| Safety level | `SAFE`, `CAUTION`, `RISKY` or `UNKNOWN`, decided by the backend from CoinGecko data |
| Preview | A read-only look at any mainnet wallet; nothing is signed |
| Blink | A shareable Solana Action that pays the bill from a post or a chat |
| No endpoint | A need the backend can't serve yet, kept as Specified with what it waits on |

## How the phases connect

```text
Phase 1  vision, rules ─────────┐
Phase 2  journeys, recovery ────┤ what the product does
Phase 3  pages, access ─────────┘
Phase 4  page blueprints ───────┐
Phase 5  section blueprints ────┤ how each part behaves
Phase 6  interaction contracts ─┘
Phase 7  code organisation ─────┐
Phase 8  plan and status ───────┤ how it gets built and proven
Phase 9  QA ────────────────────┘
```

Every phase cites the ones before it by ID. Any item can be traced from a business rule to its flow, page, section and contract, then to its sprint and QA check.

## What is deliberately not here

- No look: colour, type, spacing, layout, placement, imagery or motion.
- No screen inventories, component lists or wireframes.
- No new library picks. Charts, the end-to-end runner and the DOM testing library are chosen through the `stackcraft` skill when the work needs them.
- No backend design. Needs without an endpoint are listed for the backend owner.

## Keeping it current

- **A backend DTO changes:** run `pnpm contract`, then correct the phases that cite the changed shape.
- **A page is built or verified:** update its row in [Phase 8 §10](phase-8-implementation-roadmap.md) and nowhere else.
- **A No-endpoint need gets its endpoint:** move it from Phase 8 §10.5 into the flow, page and contract that use it, and schedule it.
- **Regenerating from the seed:** the run merges into this folder. Every existing item survives with its status, and its manifest lists what was Retained, Added, Changed and Removed. Removed stays empty unless the owner named the item.
