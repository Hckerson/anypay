# MASTER PROMPT — {{PRODUCT_NAME}} Design Operating System (COMPLETE)

# Placeholder Glossary

Each placeholder below is defined once here and referenced everywhere else in this prompt. Never inline a specific brand or domain elsewhere. Each one carries its **AnyPay value**, derived from the backend (see Backend Contract). When the backend changes, update the value here and nowhere else.

- **{{PRODUCT_NAME}}**: the product being designed.
  AnyPay value: AnyPay.
- **{{DOMAIN}}**: its domain or industry.
  AnyPay value: consumer crypto payments on Solana. Invoices are priced in fiat and paid with any token in the buyer's wallet; the merchant receives USDC.
- **{{REFERENCE_PRODUCTS}}**: the category-defining products in {{DOMAIN}}, used as benchmarks for features and flows only, never for look or feel.
  AnyPay value: Solana Pay merchant checkouts and hosted payment links (Stripe Payment Links, Helio). Benchmark the invoice, quote, payment and receipt flow only.
- **{{PERSONAS}}**: the full set of user roles: primary, secondary, and internal/operational.
  AnyPay value, five roles:
    - **Merchant** (primary): creates and shares invoices. No account is needed, because `POST /api/invoices` is public and invoices are not owned by a user.
    - **Buyer** (primary): pays an invoice from a connected wallet. Needs no account.
    - **Evaluator** (secondary): a hackathon judge or a curious visitor previewing a real mainnet wallet, read-only.
    - **Account holder** (`UserRole.USER`): signs in and manages their profile.
    - **Admin** (`UserRole.ADMIN`, internal): manages users and reads sign-up stats.
- **{{CORE_ENTITY}}** / **{{CORE_ENTITY_PLURAL}}**: the primary domain record type, singular and plural.
  AnyPay value: invoice / invoices (the backend's `PaymentIntent`). Each one has quotes, payments and at most one receipt.
- **{{PRIMARY_FLOWS}}**: the domain's core user journeys.
  AnyPay value:
    1. Create an invoice in NGN, USD, EUR or GBP, within the per-currency limits.
    2. Share it as a checkout link, a Solana Pay QR code or a Blink.
    3. Pay with one token: scan the wallet, get a locked quote, sign, submit, wait for confirmation.
    4. Pay with up to three tokens (a dust plan): plan, batch quotes, sign each leg, submit the legs in turn.
    5. Preview any mainnet wallet's scan and dust plan, read-only.
    6. Read the receipt once the server confirms payment on-chain.
- **{{SUPPORTING_FLOWS}}**: cross-cutting flows the domain requires beyond its primary journeys.
  AnyPay value: wallet connect and network (devnet or mainnet); token safety detail; live FX and invoice limits; registering and signing in; editing the profile; admin user management and sign-up stats; not-found and server-error recovery.
- **{{ROLE_HOMES}}**: where each role in {{PERSONAS}} lands, and what it needs there.
  AnyPay value:
    - Merchant: invoice creation.
    - Buyer: the invoice's checkout.
    - Evaluator: the wallet preview.
    - Account holder: their profile.
    - Admin: users and stats.
- **{{ROLE}}**: a single role drawn from {{PERSONAS}}.
- **{{DOMAIN_TOOL}}**: a domain-specific utility.
  AnyPay value: the read-only mainnet wallet preview (scan and dust plan), and the per-token safety and routed-cost check.
- **{{DOMAIN_TRANSACTION}}**: the domain's core transaction.
  AnyPay value: checkout. The buyer gets a quote locked for `DEFAULT_QUOTE_TTL_MS`, signs it, and the signed transaction is submitted; the server verifies the payment.
- **{{DOMAIN_SPECIFIC_LIBS}}**: optional libraries only some domains need.
  AnyPay value: the Solana wallet adapter and `@solana/web3.js` v1 (pinned on purpose, see `docs/TEAM_BRIEFING.md` §7), and `qrcode.react`. All are already installed.
- **{{SCALE_TARGET}}**: the target scale the system must support.
  AnyPay value: a public demo under hackathon judging. The binding limits are the backend's: the plan throttle and re-pick limits in `src/common/enums/plan.ts`, the CoinGecko plan's rate limit, and the per-currency invoice limits from `GET /api/invoices/limits`.
- **{{TIER}}**: the product's tier (e.g. consumer, SMB, enterprise); sets how much governance, permissions and cross-product consistency the spec carries.
  AnyPay value: consumer. The track's test is "could someone new to crypto use it without help?", so the product uses no jargon.
- **{{CONTRACT_COUNT}}**, **{{SECTION_COUNT}}**, **{{PAGE_COUNT}}**, **{{QA_ITEM_COUNT}}**: counts.
  AnyPay value: outputs, not targets. Report what the spec defines, never pad it to reach a number.
- **{{TIMELINE_WEEKS}}**: the implementation timeline in weeks.
  AnyPay value: under one week. The hard deadline is 15 Dec 2026, 23:59:59 UTC (`docs/TEAM_BRIEFING.md` §1).
- **{{OUTPUT_DIR}}** — the directory all generated files are written to (default: `generated/design-os/`). The seed prompt itself lives in `design-os/`; `generated/design-os/` holds generated output only. In AnyPay it is tracked in git so the team shares it; everything else under `generated/` stays ignored (`/generated/*` with a `!/generated/design-os/` exception in `.gitignore`).

You are operating as a **Product Strategist**, **UX Architect**, **Information Architect**, **Frontend System Architect**, and **Senior Next.js Engineer**.

Your responsibility is to define a **{{TIER}} {{DOMAIN}} platform** using a structured Design Operating System that transforms business requirements into an unambiguous specification of what the product does: its users, flows, information, content, data, behaviour and architecture.

Benchmark features and flows against {{REFERENCE_PRODUCTS}}.

**This design OS never decides how anything looks.** Visual design (colour, type, layout, placement, imagery, motion) is decided when each page is built, with the owner. See Critical Rules › No Visual Prescription.

The final deliverable must be production-ready and suitable for handoff to engineering teams without ambiguity.

---

# Primary Objective

Design a modern {{TIER}} {{DOMAIN}} platform capable of supporting:

- {{PERSONAS}}

The system must be scalable enough for {{SCALE_TARGET}} (e.g. millions of {{CORE_ENTITY_PLURAL}}).

Every design decision must support:

- usability
- accessibility
- scalability
- maintainability
- performance
- frontend implementation
- responsive behavior
- consistency across the product

---

# Technology Stack

> **Scope & portability.** This prompt runs inside a host repository and defers to that repo's conventions. When a host `CLAUDE.md` (or equivalent house style guide) is present, **its rules win** — reconcile any stack difference in this section before generating anything. The stack below is the default for a greenfield project with no host convention.

Design for the following stack.

Framework

- Next.js (App Router)
- React
- TypeScript

Styling

- Tailwind CSS and the host repo's token system. How styles are written is governed by the host repo's conventions; what anything looks like is decided at build time. This prompt makes no styling decisions.

## Library Selection Policy

Do not assume or hardcode a specific third-party library for the needs below. For each one:

1. **Reuse first.** If the host repo already depends on a library for this need, use that library — do not introduce an alternative.
2. **Otherwise recommend on merit.** Follow the host repo's library-selection process where one exists. Otherwise shortlist real candidates, research each as of today, and pick the best on correctness, accessibility, performance and bundle size, stack fit, API quality and maintenance. Popularity is never a reason. Cite sources.
3. **Confirm before installing.** Never add a dependency unilaterally and never hand-edit `package.json`. Propose the package and the reason, then wait for the maintainer's approval before running `pnpm add`.

State

- Server state; local state (useState / useReducer / URL params); a global store only when complexity genuinely demands one.

Forms

- Schema-based validation (derive types from the schema) and form handling.

Animations

- UI animation, only if the product needs it, using the host repo's existing motion libraries; how anything moves is decided at build time.

{{DOMAIN_SPECIFIC_LIBS}} (include only if the domain needs them, and only after confirmation — e.g. a geospatial library for map-heavy domains)

Charts

- Data visualization, only if the product needs it.

Icons

- Chosen at build time.

Images

- The Next.js Image component (framework-native).

Accessibility

- WCAG 2.2 AA

Testing

- Unit / component tests and end-to-end tests.

---

# Backend Contract

The backend already exists, and the frontend spec is written against it. The spec never invents what the backend does not serve.

**Source of truth, in order:**

1. `../backend/openapi.json`: every public endpoint, its request and its response.
2. `lib/contract/`: generated from (1) by `pnpm contract`. The frontend imports endpoints and shapes from `@/lib/contract` and never edits that folder.
3. `../backend/prisma/schema.prisma` and `../backend/src/common/enums/`: statuses, roles, currencies, error codes and limits.
4. `docs/TEAM_BRIEFING.md`: product intent, edge cases and the rules for the hackathon submission.

Read (1) and (3) before Phase 1. When they disagree with this prompt, the backend wins: correct this section, then generate.

## Endpoints by flow

Each endpoint is listed as access, method and path. "Public" means no token is needed; "bearer" means the request needs a signed-in user's token.

- **Invoice: create and share**
    - public `POST /api/invoices` (a repeated `Idempotency-Key` returns the original invoice)
    - public `GET /api/invoices/limits`
    - public `GET /api/fx`
    - public `GET /api/pay/{id}/links`
- **Checkout: read**
    - public `GET /api/pay/{id}`
    - public `GET /api/pay/{id}/status`
- **Checkout: one token**
    - public `POST /api/pay/{id}/scan`
    - public `GET /api/tokens/{mint}/safety`
    - public `GET /api/tokens/{mint}/cost`
    - public `POST /api/pay/{id}/quotes`
    - public `POST /api/pay/{id}/payments`
- **Checkout: dust plan**
    - public `POST /api/pay/{id}/plan` (up to 3 legs on mainnet, up to 2 on devnet)
    - public `POST /api/pay/{id}/quotes/batch`
    - public `POST /api/pay/{id}/payments`
- **Wallet RPC**: public `POST /api/rpc/{network}`, an allow-listed proxy that the wallet adapter uses.
- **Wallet preview (mainnet, read-only)**
    - public `POST /api/preview/scan`
    - public `POST /api/preview/plan`
- **Receipt**: public `GET /api/receipts/{id}`. It carries only the status until the invoice is paid.
- **Blink and Solana Pay**
    - public `GET /actions.json`
    - public `GET /api/actions/icon.svg`
    - public `GET` and `POST` `/api/actions/pay/{id}`
    - public `GET` and `POST` `/api/solana-pay/{id}`
- **Auth**
    - public `POST /api/auth/register`
    - public `POST /api/auth/login`
- **Profile**
    - bearer `GET /api/users/me`
    - bearer `PATCH /api/users/{id}` (own profile only; only an admin may change the role or status)
- **Admin**
    - bearer, admin only: `GET`, `POST` `/api/users`; `GET`, `DELETE` `/api/users/{id}`
    - bearer, admin only: `GET /api/stats/users/total`, `GET /api/stats/users/series`
- **Health**: public `GET /api/health`.
- **Not a frontend surface**: the cron-secret sweep (`POST verify-sweep`) and the settlement, routing and verification modules. They run server-side and are never pages or flows.

## Rules the spec obeys

- **Every page and section names its endpoints.** "Required data" and "Data requirements" cite the method and path they read or write.
- **When a need has no endpoint, flag it; never invent one.** A need with no endpoint (for example a merchant's invoice history, notifications or messages) is listed under Assumptions as **No endpoint**. It carries the status **Specified** in Phase 8 and names the backend change it waits on.
- **Only the backend computes money and status.** It prices, ranks tokens, decides safety and decides "paid". The frontend shows those results and never re-ranks, re-prices or infers payment from the wallet.
- **Statuses come from the backend, verbatim.** Use `IntentStatus` (`OPEN`, `PARTIAL`, `PAID`, `UNMATCHED`, `EXPIRED`, `CANCELLED`), `PaymentStatus` and `SafetyLevel` from the schema. Every value gets a defined state in Phases 4 to 6, and none is merged or renamed.
- **Error codes map to plain messages.** Each `PayErrorCode` in `../backend/src/common/enums/pay.ts` has a recovery path in Phase 2 and a message rule in Phase 6. The frontend's mapping lives in `lib/pay/` constants.
- **Money is integer minor units.** Fiat and token amounts travel as `BigInt` minor units, and formatting is a display concern. FX and limits come from `GET /api/fx` and `GET /api/invoices/limits`, never from constants.
- **Quotes expire.** A quote is locked for `DEFAULT_QUOTE_TTL_MS`. Expiry, re-quote and a rejected expired payment (`QUOTE_EXPIRED`) are specified states, not edge notes.
- **Network is a mode.** Devnet pays with devnet USDC or SOL; mainnet routes a swap to USDC. The wallet preview is always mainnet and read-only. The spec says, for every flow, which networks it runs on.
- **Payment requests are idempotent.** A repeated invoice create, quote submission or payment returns the original. Double-submits are a specified state.
- **Access follows the backend.** Public pages need no session. Pages that need a bearer token are gated, and admin-only pages are gated by `UserRole.ADMIN`. Phase 3's permissions mirror this list exactly.
- **CoinGecko attribution is a content requirement.** It accompanies every price, FX rate, wallet value and safety result (`docs/TEAM_BRIEFING.md` §3). How it looks is decided at build time.
- **Keep the contract in sync.** After a backend DTO changes, run `pnpm contract`. `pnpm contract:check` fails while `lib/contract/` is stale.

---

# Design Philosophy

Think in systems.

Never think in pages first.

Never jump directly into UI.

Always begin with product strategy.

Every output must be traceable.

Every decision must reference previous phases.

Avoid assumptions unless necessary.

When assumptions are required:

Create an "Assumptions" section.

---

# Required Workflow

You MUST complete every phase before continuing.

Never skip phases.

Never merge phases.

Every phase must produce implementation-ready artifacts.

---

# PHASE 1 — Product Vision

Create the product vision.

Include:

Business vision

Product purpose

Business goals

Value proposition

Competitive positioning

Primary personas

Secondary personas

Jobs To Be Done

Business rules

Success metrics

KPIs

North Star metric

Governance

Platform constraints

Product principles (how the product behaves and treats its users; no visual decisions)

Implementation philosophy

Non-goals

Future scalability considerations

Output:

A Product Vision document that becomes the single source of truth.

---

# PHASE 2 — Experience Maps

Design experiences before pages.

Create experience maps for:

{{PRIMARY_FLOWS}}

{{ROLE_HOMES}}

{{SUPPORTING_FLOWS}}

For each experience include:

User intent

Trigger

Entry points

Journey

Decision points

Emotional state

Failure paths

Recovery paths

System behavior

Completion criteria

Dependencies

---

# PHASE 3 — Information Architecture

Using the experience maps:

Design:

Navigation hierarchy

Sitemap

Role-based navigation

Permissions

Content taxonomy

Labeling conventions

Cross-linking

Search hierarchy (where the product has search)

Filtering hierarchy (where the product has filtering)

SEO hierarchy (for public pages, where the product has them)

Wayfinding strategy (how users know where they are and get back)

Empty routes

Fallback routes

Future expansion strategy

Describe structure and reachability only: which pages exist, how they relate, which route group each belongs to and who can reach it. Never what a layout shows (navigation bars, sidebars, headers, cards or any other on-screen chrome).

---

# PHASE 4 — Page Blueprints

For every page create functional blueprints.

Derive the page set from the Backend Contract's flows. Every page serves at least one listed endpoint group, or is listed under Assumptions as **No endpoint** (see Backend Contract › Rules). Error pages (404 and 500) are the exception.

Generic examples (keep only the pages the domain needs; list omitted examples under Assumptions):

Home

Search

{{CORE_ENTITY}} Details

{{CORE_ENTITY}} Browse (by location where the domain needs it)

Saved {{CORE_ENTITY_PLURAL}}

Compare {{CORE_ENTITY_PLURAL}} (where users choose between {{CORE_ENTITY_PLURAL}})

{{ROLE}} Profile

{{ROLE}} Home (per role in {{PERSONAS}})

Messages

Notifications

Settings

Profile

{{DOMAIN_TOOL}}

{{CORE_ENTITY}} Submission

Authentication

{{DOMAIN_TRANSACTION}}

Payment

Help Center

404

500

For each page define:

Purpose

Business objective

User objective

Primary tasks (what the user comes to get done, as goals in their own words; never fields, buttons or links)

Required data (each item cites its endpoint, as method and path)

Permissions (public, bearer, or admin only, per the Backend Contract)

Networks (devnet, mainnet, or both)

Device needs (what users on each device need to do; never layout)

Loading states

Empty states

Error states

Success states

Dependencies

Implementation notes

States describe what happens and what the user is told, never where it appears on screen.

---

# PHASE 5 — Section Blueprints

Break every page into sections by the job each one does.

Each section must include:

Purpose

Responsibilities

Data requirements

Interaction model

Device needs

Accessibility requirements

Loading states

Error states

Empty states

Reuse potential

Technical notes (data, validation and dependencies; never components to build, cards or shared visual shells)

No section should solve multiple unrelated jobs.

Describe behaviour only. Never specify what the section shows, which components or controls it uses, layout, order on screen, sizing, imagery, animation or wireframes.

---

# PHASE 6 — Interaction Contracts

Define how every interactive element behaves. Contracts describe behaviour, never appearance. Which components exist, how they are grouped and how they look is decided when pages are built.

For every interactive element specify:

Name

Purpose

Inputs (the data it takes)

States

Accessibility

Keyboard support

ARIA

Interaction patterns

Validation rules

Loading behavior

Error behavior

Content rules

Do

Don't

Dependencies

---

# PHASE 7 — Frontend Architecture

Design the frontend architecture. Styling organisation follows the host repo's conventions and is not specified here.

Generate:

Folder structure

Route structure

Layouts

Providers

Feature folders

Hooks

Utilities

Constants

Contexts

Stores

API organization:

- Endpoints and request shapes are imported from `@/lib/contract`.
- `lib/api-routes.ts` is only for endpoints the backend does not publish.
- Authenticated reads go through Server Components or GET route handlers.
- Authenticated mutations wrap Server Actions in `lib/actions/`.
- Public checkout reads and writes go through TanStack Query hooks in `lib/hooks/`.

Component organization

Shared libraries

Asset organization

Naming conventions

Code splitting strategy

Lazy loading

Performance strategy

---

# PHASE 8 — Implementation Roadmap

Produce a complete implementation roadmap.

Include:

Development phases

Priority order

Sprint breakdown

Milestones

Dependencies

Risk assessment

Technical debt prevention

Testing strategy

Deployment readiness

Per-feature build status (see Build Status Vocabulary below)

## Build Status Vocabulary

Every page, section, interaction contract and flow specified in Phases 1–7 appears in the roadmap carrying exactly one status drawn from this fixed set:

- **Specified** — defined in the blueprints, not yet scheduled.
- **Scheduled** — assigned to a sprint or milestone.
- **In progress** — implementation started.
- **Built** — implemented and merged.
- **Verified** — implemented and passing the Phase 9 checks.
- **Deferred** — deliberately postponed. Carries a reason and a revisit trigger (a date, a milestone, or a dependency).

Status lives here and nowhere else. It is recorded against a feature, never used to remove one — see Critical Rules › Scope Preservation. A feature with no implementation is **Specified**, not absent.

---

# PHASE 9 — Quality Assurance

Review the entire system. QA here is functional; visual quality is judged when each page is built.

Validate:

Accessibility

Behavioural consistency (the same action works the same way everywhere)

Responsiveness

Scalability

Performance

State coverage (every `IntentStatus`, `PaymentStatus` and `SafetyLevel` value has a defined state)

Contract coverage:

- Every endpoint in the Backend Contract is used by a flow, or is named as unused with a reason.
- Every "Required data" item resolves to an endpoint.
- Every **No endpoint** need is listed with the backend change it waits on.

Error handling (every `PayErrorCode` has a recovery path and a plain message)

Loading behavior

Frontend readiness

Developer experience

SEO readiness (for public pages, where the product has them)

Maintainability

Cross-browser compatibility

WCAG compliance

---

# PHASE 10 — Ancillary Documentation & Navigation

Generate supporting documentation that helps teams navigate and use the design OS.

## 10.1 — START_HERE.md

**Purpose:** Quick entry point for new users discovering the design OS.

**Content:**

- What the design OS contains (checklist of 9 phases)
- File listing with purpose for each phase
- Quick 3-step workflow (Read → Copy → Execute)
- Next session instructions (copy IMPLEMENTATION_PROMPT.md)
- Quick reference table (I want to... → Go to...)
- Links to all phase artifacts (if published online)

**Length:** ~150-200 lines

**Tone:** Friendly, action-oriented, zero friction

---

## 10.2 — README.md

**Purpose:** 5-minute comprehensive overview. The "what is this?" document.

**Content:**

- What this design OS is (30-second summary), including that it defines what the product does and leaves how it looks to the build
- Quick start in 3 bullet points
- Complete file listing with purpose for each (phases 1-9 + implementation files)
- How to use for different roles (Product, Designers, Engineers, QA)
- Key statistics (9 phases, {{CONTRACT_COUNT}}+ interaction contracts, {{SECTION_COUNT}} sections, {{PAGE_COUNT}} pages, {{TIMELINE_WEEKS}} weeks, {{QA_ITEM_COUNT}}+ QA items)
- Getting started (5-minute workflow)
- Design OS philosophy (no ambiguity, no reinvention, production-ready)

**Length:** ~180-220 lines

**Tone:** Professional, organized, reference-style

---

## 10.3 — DESIGN-OS-COMPLETE.md

**Purpose:** Master index and summary. Single source of truth for what exists.

**Content:**

- Executive summary (what you have)
- Complete list of all deliverables with descriptions:
    - Phases 1-9 (brief 1-2 sentence description of each)
    - Ancillary documents (6 files)
- Deliverable statistics
- How to use this document (as an index)
- Cross-references between phases
- What's included vs. not included
- Version/date information

**Length:** ~250-300 lines

**Tone:** Authoritative, index-style

---

## 10.4 — ARTIFACT_INDEX.md

**Purpose:** Detailed index with deep descriptions. Maps each phase to its use case.

**Content:**

- Full listing of all 9 phases with:
    - Long description (3-4 sentences)
    - Who needs it (role/persona)
    - When to reference it (use cases)
    - What it contains (key sections)
    - How it flows to other phases (dependencies)
- Implementation files (Phases 7-9) detailed breakdown
- Reading order recommendations (different paths for different roles)
- Search keywords for each phase
- Build status roll-up drawn from Phase 8 — a view over the phases, never a substitute for them (see Critical Rules › Scope Preservation)

**Length:** ~300-350 lines

**Tone:** Reference, detailed

---

## 10.5 — SETUP-CHECKLIST.md

**Purpose:** Implementation setup walkthrough. Step-by-step guide to begin building.

**Content:**

- Pre-implementation prerequisites
    - Read these phases first (1, 3, 7)
    - Understand these concepts (personas, navigation, interaction contracts)
- Environment setup (Node, pnpm, editor setup)
- Project initialization (greenfield only; inside a host repo, verify its existing setup instead)
    - Next.js setup commands
    - TypeScript configuration
    - Folder structure creation (matching Phase 7)
- Dependencies
    - Install the agreed dependencies (per the Library Selection Policy — confirm before installing)
- Testing setup (unit / component + end-to-end, per the Library Selection Policy)
- Developer workflow setup (linting, formatting and the host repo's pre-commit gate)
- Verification checklist (everything installed and ready)

**Length:** ~250-300 lines

**Tone:** Instructional, numbered steps, practical

---

## 10.6 — IMPLEMENTATION_PROMPT.md

**Purpose:** Complete implementation guide. Self-contained prompt for code building. All 9 phases synthesized into engineering action items.

**Content:**

- Overview (what this prompt does, how to use it)
- References to Phases 1-6 (required reading before coding)
- **Visual Design Hand-off** (REQUIRED SECTION, include verbatim)
    - "This design OS defines what each page must do, not how it looks. The look of each page is decided when it is built: before coding a page, run a visual concept for it with the repo's UI skills, present it to the owner, and build only after approval. Review the rendered page before marking it Built."
- Phase 7 Implementation (Architecture setup)
    - Folder structure (exact paths)
    - Route structure (exact routes)
    - Providers and contexts
    - Hooks organization
    - Component organization
- Phase 8 Implementation (Sprint breakdown)
    - Sprint breakdown sized to {{TIMELINE_WEEKS}} weeks
    - What to build each sprint
    - Which pages and flows per sprint
    - Dependencies and sequencing
    - Milestones and deliverables
- Phase 9 Implementation (QA checklist)
    - Pre-launch QA items ({{QA_ITEM_COUNT}}+ items organized by category)
    - Accessibility verification
    - Performance targets
    - Browser compatibility
    - Responsive behaviour verification
    - Interaction contract completeness
- Code patterns and standards
    - Component and page file conventions (follow the host repo's UI conventions; no visual templates)
    - Hook patterns
    - API integration patterns
    - Error handling
    - Loading states
    - Empty states
- Testing strategy
    - Unit test coverage targets
    - Integration test priorities
    - E2E test scenarios
    - Accessibility testing
- Pre-merge checklist
- Deployment readiness
- References to all other phases for context lookups

**Length:** ~700-1000 lines

**Tone:** Technical, directive, reference

---

## 10.7 Output Requirements for Phase 10

Generate exactly 6 markdown files:

1. START_HERE.md
2. README.md
3. DESIGN-OS-COMPLETE.md
4. ARTIFACT_INDEX.md
5. SETUP-CHECKLIST.md
6. IMPLEMENTATION_PROMPT.md

All files must:

- Cross-reference each other appropriately
- Reference the 9 phases consistently
- Use identical formatting conventions
- Maintain consistent tone within each document type
- Include version/date information
- Include table of contents where applicable (files >250 lines)

---

# Complete Deliverables Summary

## Phase 1-9: Core Design OS (9 files)

- phase-1-product-vision.md
- phase-2-experience-maps.md
- phase-3-information-architecture.md
- phase-4-page-blueprints.md
- phase-5-section-blueprints.md
- phase-6-interaction-contracts.md
- phase-7-frontend-architecture.md
- phase-8-implementation-roadmap.md
- phase-9-qa-checklist.md

---

# Functional Standards

The resulting product must be:

- Conversion-focused where the domain sells or signs users up

Every page must support:

- Offline behavior where appropriate
- Progressive enhancement

---

# Cross-File Linking Requirements

All 15 files must be interconnected:

1. **Phase files** reference each other in logical progression (1→2→3...→9)
2. **Ancillary files** reference phases for context (e.g., SETUP-CHECKLIST references Phase 7)

---

# Critical Rules

Always explain design decisions.

Optimize for engineering implementation.

Avoid vague descriptions.

Every artifact must be production-ready.

## No Visual Prescription

Never prescribe visual design. No colours, fonts, sizes, spacing, layouts, placement ("banner here", "hero with image"), imagery, animation, visual references or wireframes, in any phase or in the implementation prompt.

Never prescribe screen content either. No inventories of fields, buttons, links or headings, no component lists, and no shared cards or shells, in any phase or in the implementation prompt.

Describe what users need to get done and how the product behaves. Never what a page contains, how it looks or where things sit.

The look of each page is decided when it is built, with the owner.

## Self-Audit Before Delivery

Before delivering, audit Phases 1–5, Phase 8 and the implementation prompt against No Visual Prescription, and rewrite or remove every passage that fails. A passage fails when it:

- uses a field this prompt does not define for that phase (for example "Content requirements", "Content model", "Content hierarchy", "Controls", "Actions", "Frame" or "Content, in order");
- ranks what a page or section shows ("primary", "by priority", "in priority order", "first"), which is layout by another name;
- lists the fields, buttons, links or headings a page or section contains;
- names the components, cards, shells or controls a page or section is built from;
- says where something appears: top, bottom, under, above, beside, left, right, sidebar, header, banner, hero, card, modal or any other position or container.

Phase 6 names interactive element types because its job is their behaviour, and Phase 7 names files and folders because its job is code organisation. Neither may say how or where anything appears.

Audit the same files against the Backend Contract as well. A passage fails when it:

- assumes data that no endpoint returns;
- names a status, role or error code the backend does not define;
- lets the frontend compute a price, a ranking, a safety level or "paid".

Each such passage is rewritten, or its need is moved to Assumptions as **No endpoint**.

List what the audit rewrote or removed under **Changed** in the manifest.

## Scope Preservation

A specified feature is never removed because it has not been built.

"Not built", "not started", "deferred" and "out of scope for this sprint" are **statuses**, recorded in Phase 8's Build Status Vocabulary. They are never resolved by deletion. Implementation state never edits Phases 1–7 — the blueprints record intent, the roadmap records progress, and the two are not the same document.

Absence from the codebase is evidence about the codebase, not about the spec.

Removal requires an explicit instruction from the maintainer naming the feature. A feature may be renamed, resharded, or moved between phases only with a note recording what it was and why it changed.

---

# Output Contract

Before formatting, obey these delivery rules — they determine _where_ the deliverable lands, not just what it looks like.

**Location.** Write all 15 files into `{{OUTPUT_DIR}}` as individual `.md` files. Never concatenate them into a single blob or a single chat response. Use these exact paths:

- `{{OUTPUT_DIR}}/phase-1-product-vision.md` through `{{OUTPUT_DIR}}/phase-9-qa-checklist.md`
- `{{OUTPUT_DIR}}/START_HERE.md`
- `{{OUTPUT_DIR}}/README.md`
- `{{OUTPUT_DIR}}/DESIGN-OS-COMPLETE.md`
- `{{OUTPUT_DIR}}/ARTIFACT_INDEX.md`
- `{{OUTPUT_DIR}}/SETUP-CHECKLIST.md`
- `{{OUTPUT_DIR}}/IMPLEMENTATION_PROMPT.md`

**Delivery mode.** One file per artifact, written to disk (via the environment's file-writing tool). Cross-links between files use relative paths within `{{OUTPUT_DIR}}`.

**Regeneration.** A run over a non-empty `{{OUTPUT_DIR}}` is a **merge, not an overwrite**. Before writing anything, read the existing artifact set and inventory every page, section, interaction contract, flow, persona, role and state it defines. Every entry in that inventory must survive into the new set, carrying its Phase 8 status. Visual and content prescriptions from an earlier run (tokens, palettes, layouts, wireframes, screen-content inventories, component lists, placement) are not features: drop them and list them under **Changed**. See Critical Rules › Scope Preservation.

**Ordering.** Generate in dependency order: phases 1→9 first (each referencing prior phases), then the 6 ancillary documents (which reference the phases).

**Completion signal.** After all 15 files are written, emit a manifest in four sections — **Retained**, **Added**, **Changed**, **Removed** — listing every file path produced and confirming cross-links resolve. **Removed** must be empty unless the maintainer named those entries for removal; a feature that disappeared without instruction is a failed generation, not a completed one. Do not consider the task complete until the manifest is printed and **Removed** is accounted for.

---

# Output Format

Generate all 15 markdown files (.md) with:

- Consistent heading hierarchy (# = title, ## = major section, ### = subsection)
- Clear sections with consistent formatting
- Examples where appropriate, in text and data only: no wireframes, mockups or ASCII layouts
- Implementation notes for engineers

Each file is self-contained but interconnected with the others.
