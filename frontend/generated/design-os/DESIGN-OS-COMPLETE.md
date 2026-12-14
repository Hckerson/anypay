# AnyPay Design OS — Complete Index

Version 1.0 · 2026-12-12 · Seed: [`design-os/MASTER_PROMPT_COMPLETE.md`](../../design-os/MASTER_PROMPT_COMPLETE.md)

Entry: [START_HERE.md](START_HERE.md) · Overview: [README.md](README.md) · Deep index: [ARTIFACT_INDEX.md](ARTIFACT_INDEX.md) · Setup: [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md) · Build: [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md)

This is the master index of the AnyPay Design OS: the record of every deliverable that exists and where to find it.

---

## Table of contents

1. Executive summary
2. Deliverables: Phases 1–9
3. Deliverables: ancillary documents
4. Deliverable statistics
5. How to use this document
6. Cross-references between phases
7. ID registry
8. What's included
9. What's not included
10. Version and date
11. No-endpoint register
12. Assumption register
13. Ownership
14. Traceability example

---

## 1. Executive summary

You have a complete, implementation-ready specification of the AnyPay frontend. It is fifteen files in one folder, all written on 2026-12-12 against the live backend contract.

- **The product:** a merchant prices an invoice in NGN, USD, EUR or GBP and shares it as a link, a Solana Pay request or a Blink. The buyer pays with any priced token in their wallet, alone or combined with others. The merchant receives USDC, and the server verifies the payment on-chain before it issues a receipt.
- **The spec:** nine phases run from strategy to QA. Each phase builds on the ones before it and cites them by stable IDs.
- **The stance:** the spec defines behaviour, data and structure. How each page looks is decided at build time with the owner.
- **The state of the build:** the UI was restarted and `app/` holds only the root layout. The logic behind payment, preview, receipt and accounts already exists in `lib/`. [Phase 8](phase-8-implementation-roadmap.md) records every item's status.
- **The deadline:** 15 Dec 2026, 23:59:59 UTC.

## 2. Deliverables: Phases 1–9

| # | File | Description |
| --- | --- | --- |
| 1 | [phase-1-product-vision.md](phase-1-product-vision.md) | The single source of truth for why AnyPay exists and for whom. It sets the five personas, eleven jobs to be done, 21 backend-enforced business rules, success metrics and the North Star (verified fiat value settled). |
| 2 | [phase-2-experience-maps.md](phase-2-experience-maps.md) | Every journey mapped before any page exists. It covers six primary flows, five role homes and nine supporting flows, plus a recovery path for each error the backend or wallet can raise. |
| 3 | [phase-3-information-architecture.md](phase-3-information-architecture.md) | The structure: 13 pages and 2 route handlers in three route groups. It sets who can reach each page, how pages link, what is indexed, and where unknown or forbidden addresses fall back. |
| 4 | [phase-4-page-blueprints.md](phase-4-page-blueprints.md) | A functional blueprint for each page. It names the page's endpoints, permissions and networks, says what each device needs, and defines every loading, empty, error, success and status state. |
| 5 | [phase-5-section-blueprints.md](phase-5-section-blueprints.md) | Every page broken into 44 sections, each with one job. A coverage matrix proves that every status, safety level and reason code has a defined state. |
| 6 | [phase-6-interaction-contracts.md](phase-6-interaction-contracts.md) | Fifty behaviour contracts covering inputs, states, keyboard, ARIA, validation, loading and errors. It adds a message rule for each error code and a label rule for each status. |
| 7 | [phase-7-frontend-architecture.md](phase-7-frontend-architecture.md) | How the code is organised in this repo: routes, layouts, providers, feature folders, hooks (existing or still to add), constants, API organisation, components by layer, and performance budgets. |
| 8 | [phase-8-implementation-roadmap.md](phase-8-implementation-roadmap.md) | The plan to ship and the only home of build status. It has eight development phases, six half-day sprints, milestones, risks, a testing strategy and a status for every item. |
| 9 | [phase-9-qa-checklist.md](phase-9-qa-checklist.md) | Part A records the system review of the spec (contract, state, error and scope coverage). Part B lists 160 checks a page passes before it counts as Verified. |

## 3. Deliverables: ancillary documents

| File | Description |
| --- | --- |
| [START_HERE.md](START_HERE.md) | The entry point: what the folder contains, the read-copy-execute workflow, and a quick "I want to… go to…" reference. |
| [README.md](README.md) | The five-minute overview: what this is, how each role uses it, key statistics and the philosophy. |
| [DESIGN-OS-COMPLETE.md](DESIGN-OS-COMPLETE.md) | This file: the master index and summary. |
| [ARTIFACT_INDEX.md](ARTIFACT_INDEX.md) | The deep index: long descriptions per phase, who needs each one and when, reading orders, search keywords and the build status roll-up. |
| [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md) | The setup walkthrough: prerequisites, environment, verifying the repo's existing setup, dependencies, testing and developer workflow. |
| [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md) | The self-contained build prompt. It condenses all nine phases into engineering instructions and includes the required Visual Design Hand-off. |

## 4. Deliverable statistics

Counts of what the spec defines (outputs, not targets).

| Item | Count | Where |
| --- | --- | --- |
| Files | 15 (9 phases, 6 ancillary) | This folder |
| Personas | 5 | Phase 1 §6–7 |
| Jobs to be done | 11 | Phase 1 §8 |
| Business rules | 21 | Phase 1 §9 |
| Platform constraints | 10 | Phase 1 §14 |
| Primary flows | 6 | Phase 2 §1 |
| Role homes | 5 | Phase 2 §2 |
| Supporting flows | 9 | Phase 2 §3 |
| `PayErrorCode` recovery paths | 13 | Phase 2 §4 |
| Field and wallet error paths | 5 + 5 | Phase 2 §4 |
| Pages | 13 | Phase 3 §1 |
| Frontend route handlers | 2 | Phase 3 §1 |
| Sections | 44 | Phase 5 |
| Interaction contracts | 50 | Phase 6 |
| Sprints | 6 half-day sprints | Phase 8 §3 |
| Milestones | 5 | Phase 8 §4 |
| Risks | 10 | Phase 8 §6 |
| QA items | 160 | Phase 9 Part B |
| No-endpoint needs | 7 | Phase 8 §10.5 |
| Backend endpoints accounted for | All published endpoints | Phase 9 §1 |

## 5. How to use this document

Use it as an index, not as a source of detail:

1. **Finding a topic:** §2 and §3 say which file holds it; §7 says which prefix to search for.
2. **Tracing a decision:** §6 shows how each phase depends on the others. Follow an ID back to where it is defined.
3. **Checking completeness:** §8 and §9 say what is in scope and what is deliberately left out.
4. **Checking status:** go to [Phase 8 §10](phase-8-implementation-roadmap.md). Status is recorded there and nowhere else. [ARTIFACT_INDEX.md](ARTIFACT_INDEX.md) gives a roll-up view of it.

## 6. Cross-references between phases

| From | Uses | How |
| --- | --- | --- |
| Phase 2 | Phase 1 | Each flow names its persona (`V-R*`) and the rules it obeys (`V-BR*`) |
| Phase 3 | Phase 2 | Each page lists the flows it serves (`F*`, `H*`, `S*`) |
| Phase 4 | Phases 2, 3 | Each page cites its registry ID, flows and recovery entries (`E-*`), and names its sections |
| Phase 5 | Phases 2, 4 | Each section cites its page, endpoints and the states those flows need |
| Phase 6 | Phases 2, 5 | Each contract cites its sections, endpoints, recovery actions and copy constants |
| Phase 7 | Phases 3–6 | Routes map to page IDs, and hooks map to section IDs |
| Phase 8 | Phases 2–7 | Every flow, page, section and contract carries one status and a sprint |
| Phase 9 | Phases 1–8 | Part A audits coverage across all phases; Part B checks cite pages, sections, contracts and rules |
| Ancillary | Phases 1–9 | Index, overview, setup and build prompt; none adds scope |

Reading order follows the dependency chain: 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9.

## 7. ID registry

| Prefix | Meaning | Defined in |
| --- | --- | --- |
| `V-P1`–`V-P4` | Lead capabilities | Phase 1 §2 |
| `V-G1`–`V-G5` | Business goals | Phase 1 §3 |
| `V-R1`–`V-R5` | Personas | Phase 1 §6–7 |
| `J1`–`J11` | Jobs to be done | Phase 1 §8 |
| `V-BR1`–`V-BR21` | Business rules | Phase 1 §9 |
| `V-M1`–`V-M5` | Success metrics | Phase 1 §10 |
| `V-C1`–`V-C10` | Platform constraints | Phase 1 §14 |
| `V-N1`–`V-N8` | Non-goals | Phase 1 §17 |
| `A1`–`A8` | Vision assumptions (including No-endpoint needs) | Phase 1 §19 |
| `F1`–`F6`, `H1`–`H5`, `S1`–`S9` | Flows, role homes and supporting flows | Phase 2 |
| `E-<CODE>`, `E-F1`–`E-F5`, `E-W1`–`E-W5` | Error recovery entries | Phase 2 §4 |
| `P01`–`P13`, `R1`–`R2` | Pages and route handlers | Phase 3 §1 |
| `IA-A*` | IA assumptions | Phase 3 §16 |
| `P01-S1` … `P13-S1`, `X-S1`–`X-S3` | Sections | Phase 4 (names), Phase 5 (definitions) |
| `C01`–`C50` | Interaction contracts | Phase 6 |
| `FA-A*` | Architecture assumptions | Phase 7 |
| `D0`–`D7`, `SP1`–`SP6`, `M1`–`M5`, `R1`–`R10` | Development phases, sprints, milestones, risks | Phase 8 |
| `Q001`–`Q160` | QA checks | Phase 9 |

## 8. What's included

- Product strategy: vision, goals, personas, jobs, rules, metrics, governance, constraints, principles and non-goals.
- Every journey, with its failure and recovery paths.
- Every page's structure, reachability, permissions, SEO treatment and fallbacks.
- The behaviour of every page and section in every state the backend can produce.
- The behaviour of every interactive element, including keyboard and ARIA, under WCAG 2.2 AA.
- Message rules for every error code and label rules for every status.
- Code organisation that matches the repo as it is: route groups, providers, hooks, actions and constants.
- A sprint plan to the deadline, with a risk register.
- The QA review of the spec and the build checklist.
- A complete account of backend endpoints and of needs that have no endpoint.

## 9. What's not included

| Not included | Why | Where it is decided |
| --- | --- | --- |
| Colours, type, spacing, layout, placement, imagery, motion | The design OS never decides how anything looks | At build time per page, with the owner, through the repo's UI skills; logged in `docs/owner-decisions.md` |
| Screen content inventories (fields, buttons, headings, component lists) | Would prescribe the look by another name | At build time |
| Wireframes or mockups | Same | At build time |
| Library picks for needs not yet installed (charts, end-to-end runner, DOM testing library) | The Library Selection Policy forbids assuming one | The `stackcraft` skill, recorded in `docs/stack.md`, installed after approval |
| Backend changes | Frontend spec only | The backend owner; the No-endpoint list says what each waits on |
| Merchant invoice history, notifications, messages, cancelling invoices | No endpoint | Phase 8 §10.5 |
| Git and commit tracking | Handled by the team outside this spec | — |

## 10. Version and date

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Generated | 2026-12-12 |
| Seed | `design-os/MASTER_PROMPT_COMPLETE.md` |
| Backend contract read | `../backend/openapi.json`, `../backend/prisma/schema.prisma`, `../backend/src/common/enums/` as of 2026-12-12 |
| Frontend baseline | `app/` holds only `layout.tsx`; `lib/` intact (21 hooks, 5 Server Actions) |
| Previous run | None (first generation; nothing merged) |
| Location | `generated/design-os/`, tracked in git through the `.gitignore` exception |
| Regeneration | Merge, not overwrite: every specified item survives with its Phase 8 status |

## 11. No-endpoint register

Needs the backend can't serve yet. Each one stays **Specified** in [Phase 8 §10.5](phase-8-implementation-roadmap.md) until its endpoint lands.

| ID | Need | Waits on | Affects |
| --- | --- | --- | --- |
| A1 | Merchant invoice history | Invoice ownership and a per-user `GET /api/invoices` | Future `/dashboard/invoices` (Phase 3 §15) |
| A2 | Paid-invoice notifications | A notification or webhook endpoint | Future `/dashboard/notifications` |
| A3 | Messages between merchant and buyer | Not planned | — |
| A4 | Change password with the current password | `POST /api/users/me/password` | P08-S2, C39 |
| A5 | Invoice and payment KPI dashboard | Stats endpoints for intents and payments | P11 expansion |
| A6 | Cancel an invoice | A cancel endpoint and invoice ownership | P02 (merchant action) |
| IA-A3 | User search, role and status filters, total count | Query params and `total` on `GET /api/users` | P09-S3 |

## 12. Assumption register

Each phase closes with its own assumptions. This register points to them.

| Phase | IDs | Topics |
| --- | --- | --- |
| 1 | A1–A8 | No-endpoint needs, sign-out scope, the sample preview wallet |
| 2 | §6 | Invoice re-finding by link, watching for payment, excluded reasons with fee cover |
| 3 | IA-A1–IA-A5 | Shared checkout for merchant and buyer, not-found for admin routes, users list parameters, Blink domain, omitted generic pages |
| 4 | PB-A1–PB-A4 | Receipt reads destination and note from the invoice, No-endpoint needs, role in the session token |
| 5 | SB-A1–SB-A4 | Blink on the checkout, inactive search, password waits on an endpoint, receipt remaining as display arithmetic |
| 6 | IC-A1–IC-A5 | Hooks and actions still to add, note newlines, No-endpoint needs |
| 7 | FA-A1–FA-A5 | Next.js docs access, the auth redirect target, the role in the JWT, a nested admin route group, image hosts |
| 8 | RM-A1–RM-A3 | Parallel sessions, the meaning of "In progress", today's date against the deadline |

## 13. Ownership

| Area | Owner |
| --- | --- |
| This design OS (scope) | Team lead; removal needs an explicit instruction naming the item |
| Build status (Phase 8) | Whoever changes an item updates its row |
| Backend contract and No-endpoint needs | Backend owner (`TEAM_BRIEFING.md` §4) |
| Frontend code, constants and `lib/contract` sync | Frontend owner |
| Visual decisions | The owner, per page at build time, logged in `docs/owner-decisions.md` |
| New dependencies | The `stackcraft` skill, with the owner's approval, recorded in `docs/stack.md` |

## 14. Traceability example

How one rule travels through every phase. Rule `V-BR5`: a quote is locked for 60 s, and a payment against an expired quote is rejected.

| Phase | Where | What it says |
| --- | --- | --- |
| 1 | §9 `V-BR5` | The lock lasts `DEFAULT_QUOTE_TTL_MS` (60 s); a late payment gets `QUOTE_EXPIRED` (HTTP 410) |
| 1 | §15 principle 6 | Time pressure is never hidden |
| 2 | F3 steps 6–8 | The hold is counted against the server clock and announced at 30 s and 10 s |
| 2 | §4 E-QUOTE_EXPIRED | Nothing was charged; recovery is "Get a new price" (`requote`) |
| 3 | §12 | The flow position, including "price held", is always knowable |
| 4 | P02 | Loading "Locking your price"; the success state lists everything known before signing |
| 5 | P02-S7 Price hold | The section's job, data (`expiresAt`), accessibility and expiry state |
| 6 | C19 Price hold | States, announcement cadence, blocking signing at zero |
| 6 | §9 Message rules | The copy is `PAY_ERROR_COPY.QUOTE_EXPIRED`; the action is `requote` |
| 7 | §6 Hooks | `use-quote`, `use-countdown`, with `lib/pay/countdown.ts` and `lib/server-clock.ts` |
| 8 | §10.4 | C19 In progress, SP3 |
| 9 | Q015–Q017, Q083, Q084, Q143 | Announcements, blocking, re-quote, server clock and the end-to-end expiry scenario |

The same chain exists for every rule, flow and error code. Searching any ID across the folder finds every phase that handles it.
