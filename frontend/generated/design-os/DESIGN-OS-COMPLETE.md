# AnyPay Design OS — Complete Index

*v1.0 · 5 Dec 2026 · Master index and single record of what exists*

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Deliverables — Core Phases](#2-deliverables--core-phases)
3. [Deliverables — Navigation Documents](#3-deliverables--navigation-documents)
4. [Deliverable Statistics](#4-deliverable-statistics)
5. [ID Scheme](#5-id-scheme)
6. [How to Use This Document](#6-how-to-use-this-document)
7. [Cross-References Between Phases](#7-cross-references-between-phases)
8. [Traceability: Generation → Artifacts](#8-traceability-generation--artifacts)
9. [What's Included vs. Not Included](#9-whats-included-vs-not-included)
10. [Open Decisions and Assumptions](#10-open-decisions-and-assumptions)
11. [Version Information](#11-version-information)

---

## 1. Executive Summary

You have a complete, implementation-ready specification for **AnyPay**: fiat-priced invoices on Solana, payable with any token, settled in USDC, verified on-chain by the server.

- **16 files**: nine master-prompt phases, an added Phase 7b for the backend, and six navigation documents.
- **Five generations** (G1–G5) fully specified, each defined by what the system knows: the price, the route, the vendor, the settlement, the counterparty.
- **Hackathon scope** (D1, 5–11 Dec 2026): G1 plus G2 routed-cost ranking, scheduled day by day. G2 top-up and all of G3–G5 are Deferred with reasons and revisit triggers.
- **What it is not:** a visual design. The OS defines behaviour, data and structure. How each page looks is decided at build time with the owner.

Phase 7b exists because the master prompt specifies frontend architecture only, while AnyPay's invariants are enforced on the server. The host repos' `CLAUDE.md` files override the master prompt.

---

## 2. Deliverables — Core Phases

| # | File | Summary |
|---|---|---|
| 1 | [phase-1-product-vision.md](phase-1-product-vision.md) | The problem as symptom → diagnosis (DX1–DX4) → fix → result; goals BG-1…5; personas (vendor, buyer, judge, machine, operator); JTBD-1…9; the five generations; BR-1…16; INV-1…12; North Star (verified payments); constraints, principles, non-goals. |
| 2 | [phase-2-experience-maps.md](phase-2-experience-maps.md) | Flows F-01…F-19 and role homes RH-*. Each flow states intent, trigger, journey, decisions, emotional state, failures, recovery, system behaviour, completion and dependencies. |
| 3 | [phase-3-information-architecture.md](phase-3-information-architecture.md) | Sitemap P-01…P-14 across `(public)` and `(vendor)` route groups; external endpoints E-01…E-06; role access; permissions; taxonomy mapping user terms to internal names; filtering in URL params; SEO; wayfinding; empty and fallback routes. |
| 4 | [phase-4-page-blueprints.md](phase-4-page-blueprints.md) | Per page: purpose, objectives, primary tasks, required data, permissions, device needs, loading/empty/error/success states, dependencies, implementation notes. |
| 5 | [phase-5-section-blueprints.md](phase-5-section-blueprints.md) | 34 sections (3 shared S-X.*, 31 page sections), each with one job, data, interaction model, accessibility, states, reuse and technical notes. |
| 6 | [phase-6-interaction-contracts.md](phase-6-interaction-contracts.md) | 32 contracts IC-01…IC-32: inputs, states, accessibility, keyboard, ARIA, pattern, validation, loading, error, content rules, do/don't, dependencies. |
| 7 | [phase-7-frontend-architecture.md](phase-7-frontend-architecture.md) | Next.js App Router structure reconciled with host conventions: folders, routes, layouts, providers, hooks, utilities, constants, API organisation, code splitting, performance budgets. |
| 7b | [phase-7b-backend-architecture.md](phase-7b-backend-architecture.md) | NestJS module map, Prisma models for all generations, the single decimal→BigInt boundary, endpoint catalogue with error codes, scan/quote/verification pipelines, external clients with cache TTLs, security, tests, deployment. |
| 8 | [phase-8-implementation-roadmap.md](phase-8-implementation-roadmap.md) | Dev phases D1–D5, priority order, daily sprint 5–11 Dec, milestones M1–M7, dependencies, risk register, debt prevention, testing, readiness, and the build status of every flow, page, section, contract and backend module. |
| 9 | [phase-9-qa-checklist.md](phase-9-qa-checklist.md) | 155 QA items in 15 categories: invariants, hackathon compliance, flows, states, errors, performance, WCAG 2.2 AA, devices, consistency, security, operations, readiness, SEO, browsers, maintainability. |

---

## 3. Deliverables — Navigation Documents

| File | Summary |
|---|---|
| [START_HERE.md](START_HERE.md) | Entry point: checklist of phases, file purposes, Read → Copy → Execute, quick reference. |
| [README.md](README.md) | Five-minute overview, role-based usage, statistics, philosophy. |
| [DESIGN-OS-COMPLETE.md](DESIGN-OS-COMPLETE.md) | This index. |
| [ARTIFACT_INDEX.md](ARTIFACT_INDEX.md) | Deep descriptions per phase, reading orders by role, search keywords, build-status roll-up drawn from Phase 8. |
| [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md) | Prerequisites, environment, verification of the existing host repos, dependencies (approval-gated), testing and workflow setup. |
| [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md) | Self-contained engineering prompt: architecture, sprint plan, QA, code patterns, testing, pre-merge and deployment checks. |

---

## 4. Deliverable Statistics

| Measure | Count | Defined in |
|---|---|---|
| Files | 16 | — |
| Generations | 5 | Phase 1 §9 |
| Personas | 5 | Phase 1 §7 |
| Jobs to be done | 9 | Phase 1 §8 |
| Business rules | 16 | Phase 1 §10 |
| Invariants | 12 | Phase 1 §11 |
| Flows | 19 (+ 6 role homes) | Phase 2 |
| Pages | 14 | Phase 3 §1 |
| External endpoints | 6 | Phase 3 §1 |
| Sections | 34 | Phase 5 |
| Interaction contracts | 32 | Phase 6 |
| Prisma models | 9 | Phase 7b §2 |
| Backend error codes | 11 | Phase 7b §4 |
| Milestones | 7 | Phase 8 §4 |
| QA items | 155 | Phase 9 |
| D1 timeline | 1 week (5–11 Dec 2026) | Phase 8 §3 |

---

## 5. ID Scheme

| Prefix | Meaning | Home |
|---|---|---|
| `G1`–`G5` | Generation | Phase 1 §9 |
| `DX1`–`DX4` (diagnosis) | Missing capability (conversion, commitment, asset quality, verification) | Phase 1 §3 |
| `D1`–`D5` (dev phase) | Development phase | Phase 8 §1 |
| `PER-*` | Persona | Phase 1 §7 |
| `JTBD-*` | Job to be done | Phase 1 §8 |
| `BG-*` | Business goal | Phase 1 §4 |
| `BR-*` | Business rule | Phase 1 §10 |
| `INV-*` | Invariant | Phase 1 §11 |
| `F-*` | Flow | Phase 2 |
| `RH-*` | Role home | Phase 2 |
| `P-*` | Page | Phase 3 |
| `E-*` | External endpoint | Phase 3 |
| `S-*` | Section | Phase 5 |
| `IC-*` | Interaction contract | Phase 6 |
| `M*` | Milestone | Phase 8 |
| `QA-*` | QA item | Phase 9 |


---

## 6. How to Use This Document

- **As an index:** find the phase that owns a concept in §2 and §5, then follow the link.
- **As a completeness check:** §4 counts are the expected totals; a regeneration that changes them must explain why under **Changed** in its manifest.
- **As a map of dependencies:** §7 shows which phase feeds which.
- **For status:** never here. Status lives only in [Phase 8 §10](phase-8-implementation-roadmap.md); [ARTIFACT_INDEX.md](ARTIFACT_INDEX.md) carries a roll-up view of it.

---

## 7. Cross-References Between Phases

```
Phase 1 (vision, rules, invariants)
  └─▶ Phase 2 (flows trace to PER, JTBD, BR, INV)
        └─▶ Phase 3 (pages and endpoints trace to flows)
              └─▶ Phase 4 (each page lists its flows, sections, contracts, endpoints)
                    └─▶ Phase 5 (sections trace to pages; data from 7b endpoints)
                          └─▶ Phase 6 (contracts trace to sections)
                                ├─▶ Phase 7  (frontend folders map to S-* and IC-*)
                                └─▶ Phase 7b (endpoints and pipelines serve S-* and enforce INV-*)
                                      └─▶ Phase 8 (status for every F, P, S, IC, module)
                                            └─▶ Phase 9 (QA items cite INV, F, IC, budgets)
```

| From | To | Link |
|---|---|---|
| BR-2 integer money | Phase 7b §3 money boundary; Phase 7 `lib/money`; QA-A13–A15 | Rule → implementation → check |
| BR-4 server decides status | Phase 7b §5 verification; IC-13; QA-A04 | |
| BR-7 safety rules | Phase 7b `lib/safety`; S-02.3; IC-08, IC-09 | |
| BR-8 no fake data | S-X.3; IC-32; F-19; QA-B02, QA-C29 | |
| BR-9 attribution | S-X.1; QA-B03 | |
| INV-2 quote expiry | F-07; S-02.4; IC-10, IC-11; Phase 7b quote + verifier; QA-A02 | |
| Performance budgets | Phase 7 §16; QA-F01–F05 | |

---

## 8. Traceability: Generation → Artifacts

| Gen | Flows | Pages | Key sections / contracts | Backend modules |
|---|---|---|---|---|
| G1 | F-01–F-07, F-19 | P-01, P-02, P-03, P-13, P-14 | S-01.*, S-02.1–S-02.5, S-02.7–8, S-03.1–3, S-X.*; IC-01–IC-13, IC-15–17, IC-31–32 | market, invoices, checkout, preview, settlement, verification, receipts, actions |
| G2 | F-02 (cost), F-08 | P-02 | S-02.3 (premium), S-02.6; IC-07, IC-14 | routing, cost endpoint |
| G3 | F-09–F-12 | P-04, P-06–P-09 | S-04.1, S-06.1, S-07.*, S-08.1, S-08.3, S-09.*; IC-19, IC-21–23, IC-25–27 | vendor-auth, vendor |
| G4 | F-13–F-16 | P-08 (refund), P-10–P-12 | S-03.4, S-08.2, S-10.1, S-11.*, S-12.1; IC-24, IC-28–30 | settlement rule, refunds, statements, offramp |
| G5 | F-17, F-18 | P-05 | S-03.5, S-05.1; IC-18, IC-20 | receipts signing, verify, machine |

---

## 9. What's Included vs. Not Included

### Included
- Product strategy, personas, jobs, rules, invariants, metrics.
- Every flow with failure and recovery paths.
- Structure, routes, access and terminology.
- Functional blueprints for every page and section, with all states.
- Behaviour of every interactive element, including keyboard and ARIA.
- Frontend and backend architecture, data model and endpoint catalogue.
- Roadmap, risks and per-feature build status.
- Functional QA, accessibility (WCAG 2.2 AA) and compliance checks.

### Not included (by design)
- **Visual design** of any kind: colour, type, size, spacing, layout, placement, imagery, motion, wireframes. Decided per page at build time with the owner.
- **Screen-content inventories:** no lists of fields, buttons or components per page.
- **Library choices beyond what the repos already use.** Any new dependency goes through the `stackcraft` process and owner approval.
- **Off-ramp provider and x402 protocol details** (unverified as of 5 Dec 2026; specified as interfaces).
- **Hackathon logistics** (prize split, submission form): see `docs/TEAM_BRIEFING.md`.

---

## 10. Open Decisions and Assumptions

| Item | Status | Source |
|---|---|---|
| Domain serving Blink actions and `actions.json` | Open (brief: 6 Dec) | Phase 1 A3, Phase 3 §1 |
| Persona: Lagos social-commerce vendor | Assumed, owner-approved | Phase 1 A1 |
| Invoices don't expire by default; quotes do | Assumed | Phase 1 A2 |
| Off-ramp provider (G4) | Unverified | Phase 1 A4 |
| x402 machine payments (G5) | Unverified | Phase 1 A4 |
| Starter email/password auth module | Kept untouched; exposure is the owner's call | Phase 7b Assumptions |
| `LIVE_ENABLED` for the judged deployment | Open | Phase 8 §9 |
| Omitted master-prompt example pages | Listed with reasons | Phase 3, Phase 4 Assumptions |

---

## 11. Version Information

| Field | Value |
|---|---|
| Version | v1.0 |
| Date | 5 Dec 2026 |
| Generation of spec | Fifth (G1–G5) |
| Seed | `design-os/MASTER_PROMPT_COMPLETE.md` |
| Output location | `frontend/generated/design-os/` (tracked; the rest of `generated/` stays ignored) |
| Overrides | `frontend/.claude/CLAUDE.md`, `backend/.claude/CLAUDE.md`; hackathon rules from `docs/TEAM_BRIEFING.md` |
| Regeneration | Merge, never overwrite; nothing specified is removed without an instruction naming it |

Related: [START_HERE.md](START_HERE.md) · [README.md](README.md) · [ARTIFACT_INDEX.md](ARTIFACT_INDEX.md) · [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md) · [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md)
