# Start Here — AnyPay Design OS

*v1.0 · 5 Dec 2026 · Fifth-generation spec · 16 files*

Welcome. This folder is the complete specification for **AnyPay**: naira (and USD/EUR/GBP) invoices, paid with any Solana token, settled in USDC, verified on-chain.

It tells you **what the product does** — users, flows, pages, behaviour, data, architecture. It does **not** tell you how anything looks. The look of each page is decided when that page is built, with the owner.

---

## What's inside

- [x] Phase 1 — Product vision, personas, jobs, rules, invariants, the five generations
- [x] Phase 2 — Experience maps (19 flows + role homes)
- [x] Phase 3 — Information architecture (sitemap, access, taxonomy)
- [x] Phase 4 — Page blueprints (14 pages)
- [x] Phase 5 — Section blueprints (34 sections)
- [x] Phase 6 — Interaction contracts (32 contracts)
- [x] Phase 7 — Frontend architecture
- [x] Phase 7b — Backend architecture (added; see below)
- [x] Phase 8 — Implementation roadmap and build status
- [x] Phase 9 — QA checklist (155 items)

Plus six navigation documents (this file, README, master index, artifact index, setup checklist, implementation prompt).

### Why there is a Phase 7b

The master prompt this OS is generated from covers frontend architecture only. AnyPay's money invariants are enforced on the server, so the backend gets its own architecture phase. The host repos' `CLAUDE.md` files override the master prompt, which permits this addition. That makes **16 files** instead of 15.

---

## Files and what they're for

| File | Read it when you need to… |
|---|---|
| [phase-1-product-vision.md](phase-1-product-vision.md) | Know why AnyPay exists, who it serves, and which rules and invariants can never break |
| [phase-2-experience-maps.md](phase-2-experience-maps.md) | Follow a user journey end to end, including failures and recovery |
| [phase-3-information-architecture.md](phase-3-information-architecture.md) | Know which routes exist, who can reach them, and what things are called |
| [phase-4-page-blueprints.md](phase-4-page-blueprints.md) | Build a page: its purpose, data, permissions and every state |
| [phase-5-section-blueprints.md](phase-5-section-blueprints.md) | Build a section: its single job, data and states |
| [phase-6-interaction-contracts.md](phase-6-interaction-contracts.md) | Build an interactive element: inputs, states, keyboard, ARIA, validation |
| [phase-7-frontend-architecture.md](phase-7-frontend-architecture.md) | Know where frontend code goes and how it talks to the backend |
| [phase-7b-backend-architecture.md](phase-7b-backend-architecture.md) | Know the data model, endpoints, pipelines and external clients |
| [phase-8-implementation-roadmap.md](phase-8-implementation-roadmap.md) | Know what is scheduled when, and the status of every feature |
| [phase-9-qa-checklist.md](phase-9-qa-checklist.md) | Check a feature before marking it Verified |
| [README.md](README.md) | Get a five-minute overview |
| [DESIGN-OS-COMPLETE.md](DESIGN-OS-COMPLETE.md) | See the master index of everything that exists |
| [ARTIFACT_INDEX.md](ARTIFACT_INDEX.md) | Find the right phase for a question, by role and keyword |
| [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md) | Prepare your environment before building |
| [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md) | Start a coding session with everything synthesized into action items |

---

## Quick workflow: Read → Copy → Execute

1. **Read** [Phase 1](phase-1-product-vision.md) §9–§11 (generations, business rules, invariants). Ten minutes. Everything else depends on these.
2. **Copy** [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md) into a new coding session.
3. **Execute** the next Scheduled item in [Phase 8 §10](phase-8-implementation-roadmap.md). Before coding any page, run the visual concept with the repo's UI skills and get the owner's approval.

---

## Next session

Open a fresh session and paste [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md). It names the current sprint day, the pages and endpoints for it, and the QA items that must pass. When something lands, update its status in [Phase 8 §10](phase-8-implementation-roadmap.md) — and only there.

---

## The idea in one table

| Gen | The system knows… | What it adds |
|---|---|---|
| G1 | the price | Fiat invoice → 60 s locked quote → one signature → server-verified receipt |
| G2 | the route | Tokens ranked by what paying with them really costs |
| G3 | the vendor | Wallet sign-in, ledger, reusable pay links |
| G4 | the settlement | Splits, refunds, statements, cash-out |
| G5 | the counterparty | Machine payments and portable, independently verifiable receipts |

All five are specified. The hackathon build (D1, 5–11 Dec) is **G1 plus G2 routed-cost ranking**. Everything else is **Deferred** with a reason and a revisit trigger — never deleted.

---

## Quick reference

| I want to… | Go to… |
|---|---|
| Understand the problem and the fix | [Phase 1 §3](phase-1-product-vision.md) |
| See the rules that can't break | [Phase 1 §10–§11](phase-1-product-vision.md) |
| Know what the buyer goes through | [Phase 2 F-02](phase-2-experience-maps.md) |
| Know what happens when a quote expires | [Phase 2 F-07](phase-2-experience-maps.md), [IC-10–IC-12](phase-6-interaction-contracts.md) |
| See every route and who can reach it | [Phase 3 §1, §3](phase-3-information-architecture.md) |
| Know the user-facing word for a status | [Phase 3 §5](phase-3-information-architecture.md) |
| Build the checkout page | [Phase 4 P-02](phase-4-page-blueprints.md), [Phase 5 S-02.*](phase-5-section-blueprints.md) |
| Build the token selector | [IC-07](phase-6-interaction-contracts.md) |
| Find where a hook or constant lives | [Phase 7 §2, §6, §8](phase-7-frontend-architecture.md) |
| See the Prisma models | [Phase 7b §2](phase-7b-backend-architecture.md) |
| Find an endpoint | [Phase 7b §4](phase-7b-backend-architecture.md) |
| Know where a decimal becomes a BigInt | [Phase 7b §3](phase-7b-backend-architecture.md) |
| Know what's due today | [Phase 8 §3](phase-8-implementation-roadmap.md) |
| Check a feature's status | [Phase 8 §10](phase-8-implementation-roadmap.md) |
| Check hackathon compliance | [Phase 9 §B](phase-9-qa-checklist.md) |
| Set up my machine | [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md) |

---

## Three rules to keep in mind

1. **The server decides status.** The browser never writes "paid". (BR-4, INV-4)
2. **Integer money only.** One decimal-to-integer boundary, on the backend. (BR-2)
3. **Never fake data.** If a price is unavailable, say so. (BR-8)

---

## Where the source of truth lives

| Topic | Authority |
|---|---|
| Hackathon rules, deadlines, prizes | `docs/TEAM_BRIEFING.md` |
| Product behaviour | This design OS |
| Code conventions | `frontend/.claude/CLAUDE.md`, `backend/.claude/CLAUDE.md` (override this OS on conflict) |
| Look and feel | Decided per page at build time (pagecraft) |

This folder lives under `generated/` and is tracked in git (the only tracked part of `generated/`; owner decision, 5 Dec). Regenerating it merges with the existing set; nothing specified is removed without an explicit instruction naming it.
