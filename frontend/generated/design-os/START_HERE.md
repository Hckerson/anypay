# Start Here — AnyPay Design OS

Version 1.0 · 2026-12-12

New to this folder? Read this page, then follow the three steps below. It takes five minutes.

Related: [README.md](README.md) · [DESIGN-OS-COMPLETE.md](DESIGN-OS-COMPLETE.md) · [ARTIFACT_INDEX.md](ARTIFACT_INDEX.md) · [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md) · [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md)

---

## What this is

The AnyPay Design OS is the complete specification of what the AnyPay frontend does: who uses it, the journeys they take, the pages and sections those journeys need, how every interactive element behaves, how the code is organised, what gets built when, and how each piece is checked.

It never decides how anything looks. Colour, type, layout and motion are decided page by page at build time, with the owner.

Everything here is written against the real backend (`../backend/openapi.json`). Nothing in it depends on an endpoint that doesn't exist. Needs the backend can't serve yet are listed as **No endpoint**, together with the backend change each one waits on.

## What it contains

- [x] **Phase 1 — Product vision:** who AnyPay is for, its business rules (`V-BR1`–`V-BR21`) and its non-goals
- [x] **Phase 2 — Experience maps:** 6 primary flows, 5 role homes, 9 supporting flows and the error recovery catalogue
- [x] **Phase 3 — Information architecture:** 13 pages and 2 route handlers, the sitemap, permissions and fallbacks
- [x] **Phase 4 — Page blueprints:** one blueprint per page, covering data, states and permissions
- [x] **Phase 5 — Section blueprints:** 44 sections, one job each
- [x] **Phase 6 — Interaction contracts:** 50 contracts plus the message and status-label rules
- [x] **Phase 7 — Frontend architecture:** folders, routes, providers, hooks and API organisation
- [x] **Phase 8 — Implementation roadmap:** 6 half-day sprints, risks and a build status for every item
- [x] **Phase 9 — QA checklist:** the system review plus 160 build checks

## Files and what each is for

| File | Purpose |
| --- | --- |
| [phase-1-product-vision.md](phase-1-product-vision.md) | Why the product exists, for whom, and the rules it never breaks |
| [phase-2-experience-maps.md](phase-2-experience-maps.md) | Each journey step by step, with failures and recovery |
| [phase-3-information-architecture.md](phase-3-information-architecture.md) | Which pages exist, who can reach them and how they link |
| [phase-4-page-blueprints.md](phase-4-page-blueprints.md) | What each page is for and every state it has |
| [phase-5-section-blueprints.md](phase-5-section-blueprints.md) | Each section's job, data, accessibility and states |
| [phase-6-interaction-contracts.md](phase-6-interaction-contracts.md) | How each interactive element behaves, including keyboard and ARIA |
| [phase-7-frontend-architecture.md](phase-7-frontend-architecture.md) | Where every file goes and how data flows |
| [phase-8-implementation-roadmap.md](phase-8-implementation-roadmap.md) | Sprint plan, risks and per-item build status |
| [phase-9-qa-checklist.md](phase-9-qa-checklist.md) | Coverage audit and the checks a page passes before it counts as Verified |
| [README.md](README.md) | Five-minute overview |
| [DESIGN-OS-COMPLETE.md](DESIGN-OS-COMPLETE.md) | Master index of every deliverable |
| [ARTIFACT_INDEX.md](ARTIFACT_INDEX.md) | Deep index: who needs each phase and when, plus the build status roll-up |
| [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md) | Verify the repo is ready before building |
| [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md) | The self-contained prompt for building the pages |

## The three-step workflow

### 1. Read

Read [Phase 1](phase-1-product-vision.md), [Phase 3](phase-3-information-architecture.md) and [Phase 7](phase-7-frontend-architecture.md) first. Together they cover what the product promises, which pages exist, and where the code goes. Then read the Phase 4 blueprint of the page you are about to build.

### 2. Copy

Copy [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md) into a new agent session. It brings together all nine phases as engineering instructions and points back to them for detail.

### 3. Execute

Work through [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md), then build in the order set by [Phase 8](phase-8-implementation-roadmap.md). Before building each page:

1. Run a visual concept for it with the repo's UI skills.
2. Present the concept to the owner and get approval.
3. Build the page.
4. Review the rendered page.
5. Run the Phase 9 checks.
6. Update the page's status in Phase 8.

## Next session

To start a build session, **copy [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md)** into the new session. Nothing else is needed; it links to everything here.

To resume, open [Phase 8 §10](phase-8-implementation-roadmap.md) and pick up the next **Scheduled** item in sprint order.

## Quick reference

| I want to… | Go to |
| --- | --- |
| Understand the product in one minute | [Phase 1 §1–2](phase-1-product-vision.md) |
| Know which rule forbids something | [Phase 1 §9 Business rules](phase-1-product-vision.md) |
| See what happens when a payment fails | [Phase 2 §4 Error recovery catalogue](phase-2-experience-maps.md) |
| Find a page's route and who can reach it | [Phase 3 §1 Page registry](phase-3-information-architecture.md) |
| Know which endpoint a page reads | Phase 4, that page's "Required data" ([Phase 4](phase-4-page-blueprints.md)) |
| Know every state a section has | [Phase 5](phase-5-section-blueprints.md) |
| Get the keyboard and ARIA behaviour of a control | [Phase 6](phase-6-interaction-contracts.md) |
| Find the copy for an error code | [Phase 6 §9 Message rules](phase-6-interaction-contracts.md) |
| Know where a new file goes | [Phase 7 §1 Folder structure](phase-7-frontend-architecture.md) |
| Know whether a hook exists or still needs adding | [Phase 7 §6 Hooks](phase-7-frontend-architecture.md) |
| See what to build next | [Phase 8 §3 Sprint breakdown](phase-8-implementation-roadmap.md) |
| Check an item's build status | [Phase 8 §10](phase-8-implementation-roadmap.md) |
| See what is waiting on the backend | [Phase 8 §10.5 No-endpoint needs](phase-8-implementation-roadmap.md) |
| Check a page before calling it done | [Phase 9 Part B](phase-9-qa-checklist.md) |
| Set up the repo | [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md) |

## IDs you will see everywhere

| Prefix | Means | Defined in |
| --- | --- | --- |
| `V-R1`–`V-R5` | Personas | Phase 1 |
| `V-BR*`, `V-C*`, `V-N*` | Business rules, constraints and non-goals | Phase 1 |
| `F1`–`F6`, `H1`–`H5`, `S1`–`S9` | Flows, role homes and supporting flows | Phase 2 |
| `E-*` | Error recovery entries | Phase 2 §4 |
| `P01`–`P13`, `R1`–`R2` | Pages and route handlers | Phase 3 |
| `P02-S4`, `X-S1`, … | Sections | Phase 4 (names), Phase 5 (definitions) |
| `C01`–`C50` | Interaction contracts | Phase 6 |
| `SP1`–`SP6`, `M1`–`M5`, `R1`–`R10` | Sprints, milestones and risks | Phase 8 |
| `Q001`–`Q160` | QA checks | Phase 9 |

`R1`/`R2` are route handlers in Phase 3 and `R1`–`R10` are risks in Phase 8. Which one is meant is always clear from the phase.

## Where this came from

- **Seed prompt:** [`design-os/MASTER_PROMPT_COMPLETE.md`](../../design-os/MASTER_PROMPT_COMPLETE.md). Regenerating from the seed merges into this folder; it doesn't overwrite it.
- **Backend contract:** `../backend/openapi.json`, `../backend/prisma/schema.prisma`, `../backend/src/common/enums/`.
- **Product intent:** `docs/TEAM_BRIEFING.md`.
- **Tracked in git:** `generated/design-os/` is the one exception to `/generated/*` in `.gitignore`, so the whole team shares it.

## Rules that never bend

1. The backend computes every price, ranking, safety level and "paid" status. The frontend only shows them.
2. A feature is never deleted because it isn't built yet. Not being built is a status, recorded in Phase 8.
3. Nothing here says how anything looks.
4. A new dependency is ranked through the `stackcraft` skill and installed only after approval.
5. Every price, FX rate, wallet value and safety result carries CoinGecko attribution.

## Deadline

The hard deadline is **15 Dec 2026, 23:59:59 UTC**. [Phase 8](phase-8-implementation-roadmap.md) plans six half-day sprints (SP1–SP6) to reach it.

## Your first session, step by step

1. Run through [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md) and stop at the first item that fails.
2. Open [Phase 8 §3](phase-8-implementation-roadmap.md) and find the current sprint.
3. Pick the next **Scheduled** item in that sprint, then note its page ID (for example P01).
4. Open that page's blueprint in [Phase 4](phase-4-page-blueprints.md) and list the section IDs in its Dependencies line.
5. Read those sections in [Phase 5](phase-5-section-blueprints.md) and the contracts they cite in [Phase 6](phase-6-interaction-contracts.md).
6. Check [Phase 7 §6](phase-7-frontend-architecture.md) for any hook marked "to add" that the page needs.
7. Make the visual concept, get the owner's approval, then build.
8. Run the scoped checks (type-check, lint and tests on the files you touched) and the [Phase 9](phase-9-qa-checklist.md) items for the page.
9. Update the page's status in [Phase 8 §10](phase-8-implementation-roadmap.md).

## Common questions

**Why doesn't this say what the checkout looks like?**
Because the look is decided per page at build time, with the owner. This OS defines what the checkout must do in every state.

**A page needs data the backend doesn't send. What now?**
Don't invent it. Add it to Phase 8 §10.5 as **Specified** with the backend change it waits on, and tell the backend owner.

**Something here disagrees with `openapi.json`.**
The backend wins. Correct the phase that is wrong and record the correction.

**Can I drop a section that isn't needed for the demo?**
No. Mark it with a status in Phase 8. Removing a feature needs the owner's explicit instruction naming it.

**Where does copy come from?**
From the existing constants in `lib/` (for example `PAY_ERROR_COPY`, `BILL_COPY`, `PICKER_COPY`). New copy that is used twice goes into `lib/<feature>/constants.ts`.

**Which wallet should I test with?**
Phantom and Solflare, desktop and mobile. See [Phase 9 §17](phase-9-qa-checklist.md).
