# IMPLEMENTATION PROMPT — AnyPay

*AnyPay Design OS · v1.0 · 5 Dec 2026 · Fifth-generation spec, first build window 5–11 Dec 2026*

Self-contained guide for building AnyPay from this design OS. Copy it into a new session as the opening prompt, or read it top to bottom before writing code. It synthesises [Phases 1–9](DESIGN-OS-COMPLETE.md) into engineering action items; it adds no features. When this prompt and a phase file disagree, the phase file wins; when a phase file and a host `CLAUDE.md` disagree, the host `CLAUDE.md` wins.

Related: [START_HERE](START_HERE.md) · [README](README.md) · [DESIGN-OS-COMPLETE](DESIGN-OS-COMPLETE.md) · [ARTIFACT_INDEX](ARTIFACT_INDEX.md) · [SETUP-CHECKLIST](SETUP-CHECKLIST.md)

---

## Table of Contents

1. [Overview](#1-overview)
2. [Required Reading (Phases 1–6)](#2-required-reading-phases-16)
3. [Visual Design Hand-off](#3-visual-design-hand-off)
4. [Non-Negotiables](#4-non-negotiables)
5. [Phase 7 Implementation — Frontend](#5-phase-7-implementation--frontend)
6. [Phase 7b Implementation — Backend](#6-phase-7b-implementation--backend)
7. [Contract Workflow (Backend → Frontend)](#7-contract-workflow-backend--frontend)
8. [Phase 8 Implementation — Sprint Breakdown](#8-phase-8-implementation--sprint-breakdown)
9. [Phase 9 Implementation — QA Checklist](#9-phase-9-implementation--qa-checklist)
10. [Code Patterns and Standards](#10-code-patterns-and-standards)
11. [Testing Strategy](#11-testing-strategy)
12. [Pre-Merge Checklist](#12-pre-merge-checklist)
13. [Deployment Readiness](#13-deployment-readiness)
14. [Deferred Generations (G2 top-up, G3–G5)](#14-deferred-generations-g2-top-up-g3g5)
15. [Lookup Table: Where to Find What](#15-lookup-table-where-to-find-what)

---

## 1. Overview

### What this prompt does

It turns the AnyPay design OS into an ordered build: what to create, in which file, in which order, against which acceptance criteria. It covers both apps in the monorepo:

- `frontend/` — Next.js 16 App Router, React 19, Tailwind v4, Base UI, TanStack Query, Solana wallet adapter.
- `backend/` — NestJS 11, Prisma 7, Postgres, Redis, `@solana/web3.js@1`, `@solana/pay@0.2`, `@solana/actions`.

### What AnyPay is (one paragraph)

A vendor names a price in NGN, USD, EUR or GBP and gets a link, a Solana Pay QR and a Blink. A buyer opens it, connects a wallet, sees which of their tokens can cover the bill, how safe each is, and (G2) what each really costs; locks a 60-second quote; signs once. The vendor receives at least the invoiced USDC, and the server proves it on-chain before anyone is told it is paid. Source: [Phase 1 §1–§3](phase-1-product-vision.md).

### How to use this prompt

1. Read [§2](#2-required-reading-phases-16) and the phases it lists.
2. Set up per [SETUP-CHECKLIST](SETUP-CHECKLIST.md).
3. Build in the order of [§8](#8-phase-8-implementation--sprint-breakdown); each day names pages (`P-*`), sections (`S-*`), contracts (`IC-*`) and flows (`F-*`).
4. Before marking anything **Built**, run the QA items in [§9](#9-phase-9-implementation--qa-checklist) that apply to it; before **Verified**, all of them.
5. Update statuses in [Phase 8 §10](phase-8-implementation-roadmap.md) — and only there.

### Scope of the first build window

| In the build (Scheduled) | Specified but Deferred |
|---|---|
| All of G1 (invoice, checkout, quote, settle, verify, receipt, Blink, QR, preview, devnet funding, outage handling) | G2 multi-token top-up (F-08, S-02.6, IC-14) |
| G2 routed-cost ranking (premium on token options) | All of G3 (vendor sign-in, ledger, pay links, events) |
| P-13 / P-14 error pages | All of G4 (splits, refunds, statements, cash-out) |
| | All of G5 (portable receipts, verifier, machine payments) |

Deferred is a status, not a deletion. Never remove a Deferred feature from any phase file. See [Phase 8 §10](phase-8-implementation-roadmap.md) for reasons and revisit triggers.

---

## 2. Required Reading (Phases 1–6)

Read in order. Each builds on the last.

| Phase | Read for | Key IDs |
|---|---|---|
| [Phase 1 — Product Vision](phase-1-product-vision.md) | Personas, jobs, the five generations, business rules, invariants | `PER-*`, `JTBD-*`, `G1–G5`, `BR-1…BR-16`, `INV-1…INV-12` |
| [Phase 2 — Experience Maps](phase-2-experience-maps.md) | Every flow's journey, failure and recovery paths, system behaviour | `F-01…F-19`, `RH-*` |
| [Phase 3 — Information Architecture](phase-3-information-architecture.md) | Sitemap, route groups, permissions, taxonomy, labeling, fallback routes | `P-01…P-14`, `E-01…E-06` |
| [Phase 4 — Page Blueprints](phase-4-page-blueprints.md) | Per-page purpose, tasks, required data, all states | `P-*` |
| [Phase 5 — Section Blueprints](phase-5-section-blueprints.md) | Per-section responsibilities, data, interaction model, states | `S-X.*`, `S-01.1…S-12.1` |
| [Phase 6 — Interaction Contracts](phase-6-interaction-contracts.md) | Behaviour, keyboard, ARIA, validation, errors for every interactive element | `IC-01…IC-32` |

Then read [Phase 7](phase-7-frontend-architecture.md) and [Phase 7b](phase-7b-backend-architecture.md) for code organisation; this prompt's [§5](#5-phase-7-implementation--frontend) and [§6](#6-phase-7b-implementation--backend) summarise them.

### Minimum reading per role

| Role | Must read |
|---|---|
| Backend engineer | Phase 1 §10–§11, Phase 2 F-01…F-07 + F-19, Phase 7b |
| Frontend engineer | Phase 1 §10–§11, Phase 3, Phase 4 P-01…P-03 + P-13/14, Phase 5 S-X.*, S-01.*, S-02.*, S-03.1–3, Phase 6, Phase 7 |
| Demo / README owner | Phase 1, Phase 2 F-01…F-06, Phase 8 §4, Phase 9 §B |

---

## 3. Visual Design Hand-off

This design OS defines what each page must do, not how it looks. The look of each page is decided when it is built: before coding a page, run a visual concept for it with the repo's UI skills, present it to the owner, and build only after approval. Review the rendered page before marking it Built.

In this repo the UI skills are `pagecraft` (all UI layers) and `stagecraft` (the stage, if any page uses one). Nothing in this prompt decides colour, type, layout, placement, imagery or motion.

---

## 4. Non-Negotiables

These hold across both apps. Each has a source and at least one QA item.

### 4.1 Business rules that shape code

| Rule | Code consequence | Source |
|---|---|---|
| Integer money only | `bigint` / Prisma `BigInt` for every fiat minor unit, USDC minor unit and token base unit; one decimal→integer boundary in `backend/src/lib/money.ts` | BR-2 |
| 60 s quote lock | Server stores `expiresAt`; server rejects late payments; client countdown is advisory | BR-3, INV-2 |
| Server decides status | No public endpoint accepts a status; verification reads chain data | BR-4, INV-4 |
| Mainnet swap vs devnet transfer | Jupiter `/order` ExactOut → `/build` ExactIn on mainnet; direct SOL/USDC transfer on devnet | BR-5 |
| Hide unpriceable/unroutable tokens with reason | Scan returns `excluded[]` with reasons; selector never offers them | BR-6, INV-3 |
| Safety rules stated to users | `lib/safety.ts` returns `{ level, reasons[] }`; UI renders reasons in words | BR-7 |
| No mock data | Outage → error code, never stale or invented values; test fixtures recorded from real responses | BR-8 |
| Attribution | Every CoinGecko-derived surface renders S-X.1 | BR-9 |
| Keys backend-only | Frontend never calls CoinGecko or Jupiter directly | BR-10 |
| Idempotency | `Idempotency-Key` on invoice creation; unique receipt per intent | BR-11, INV-5 |
| Plain words | Copy from constants; statuses per Phase 3 §5 taxonomy | BR-12 |

### 4.2 Invariants that need named tests (G1 + G2 build)

| ID | Test must prove |
|---|---|
| INV-1 | PAID only when Σ vendor USDC delta ≥ target |
| INV-2 | Payment signed after `expiresAt` is rejected |
| INV-3 | Every offered token is priced, routable and has a safety level |
| INV-4 | Every receipt has an on-chain transaction found by reference; no client call changes status |
| INV-5 | At most one PAID transition per intent; later payments are DUPLICATE |
| INV-6 | Every offered token has a premium before selection (G2 ranking) |

INV-7…INV-12 belong to Deferred features; write their tests when those features are scheduled.

### 4.3 Host repo rules

- Frontend: `frontend/.claude/CLAUDE.md` — no hardcoding (constants files), match existing architecture, minimise LOC, never delete unbuilt features, Base UI only, TanStack Query for server state, Server Actions only for authenticated mutations, `lib/` has no JSX, contract layer generated and never edited.
- Backend: `backend/.claude/CLAUDE.md` — one job per file, Prisma only in `common/repos/`, Controller → Service → Repository, services return domain objects, constants in `common/enums/`, config via `ConfigService`, no `console.*`, **relative imports in `src/`** (since commit 4a4d91e; the CLAUDE.md rule 10 text still says absolute and is out of date).
- Dependencies: none is specified by this OS. Any new package goes through the `stackcraft` skill and owner approval before `pnpm add`.

---

## 5. Phase 7 Implementation — Frontend

Source: [Phase 7](phase-7-frontend-architecture.md). Paths are exact.

### 5.1 Folder structure to create

```
frontend/
├── app/
│   ├── layout.tsx                        exists — add QueryProvider
│   ├── not-found.tsx                     P-13
│   ├── error.tsx                         P-14
│   ├── global-error.tsx                  P-14 root fallback
│   ├── actions.json/route.ts             E-01 — only if Blinks are frontend-hosted
│   ├── api/actions/pay/[id]/route.ts     E-02 — same condition
│   ├── api/actions/l/[slug]/route.ts     E-03 — G3, Deferred
│   ├── (public)/
│   │   ├── layout.tsx                    WalletProvider
│   │   ├── page.tsx                      P-01
│   │   ├── pay/[id]/page.tsx             P-02
│   │   ├── receipt/[id]/page.tsx         P-03
│   │   ├── l/[slug]/page.tsx             P-04 — Deferred (G3)
│   │   ├── verify/page.tsx               P-05 — Deferred (G5)
│   │   └── signin/page.tsx               P-06 — Deferred (G3)
│   └── (vendor)/                         all Deferred (G3/G4)
│       ├── layout.tsx
│       ├── ledger/page.tsx               P-07
│       ├── ledger/[id]/page.tsx          P-08
│       ├── links/page.tsx                P-09
│       ├── statements/page.tsx           P-11
│       ├── cash-out/page.tsx             P-12
│       └── settings/settlement/page.tsx  P-10
├── components/
│   ├── ui/            Base UI primitives via shadcn CLI (base)
│   ├── common/        S-X.1, S-X.2, S-X.3, IC-16, IC-17
│   ├── providers/     query-provider.tsx, wallet-provider.tsx, vendor-events-provider.tsx (G3)
│   ├── invoice/       S-01.*
│   ├── pay/           S-02.*
│   ├── receipt/       S-03.*
│   ├── links/         S-04.1, S-09.* (G3)
│   ├── ledger/        S-07.*, S-08.* (G3/G4)
│   ├── settlement/    S-10.1, S-11.*, S-12.1 (G4)
│   └── verify/        S-05.1 (G5)
└── lib/
    ├── constants.ts   ROUTES, QUERY_KEYS root
    ├── contract/      generated — never edit
    ├── api-client.ts  exists
    ├── api-server.ts  exists
    ├── actions/       Server Actions (G3+)
    ├── hooks/         use-*.ts (§5.5)
    ├── money/         parse.ts, format.ts, constants.ts (+ tests)
    ├── pay/           constants.ts, urls.ts, quote-clock.ts
    ├── solana/        connection.ts, wallet.ts
    ├── validations/   invoice.ts, pay-link.ts, split-rule.ts, refund.ts
    └── types/         only types not derivable from the contract
```

Create Deferred folders only when their generation is scheduled; until then they exist in the spec, not the tree.

### 5.2 Route structure

| Route | Page | Rendering | Server data | Client islands | Indexed |
|---|---|---|---|---|---|
| `/` | P-01 | Server shell | — | invoice form, wallet fill, share | yes |
| `/pay/[id]` | P-02 | Server + islands | `GET /api/pay/{id}`, no cache | wallet, token options, quote, status, preview, funding | no |
| `/receipt/[id]` | P-03 | Server | `GET /api/receipts/{id}`, revalidate on tag `receipt:{id}` | copy; confirming state if not verified | no |
| `/l/[slug]` | P-04 (G3) | Server + island | `GET /api/links/{slug}` | open-amount form | no |
| `/verify` | P-05 (G5) | Server shell | receipt key (cached) | verifier | yes |
| `/signin` | P-06 (G3) | Server shell | — | wallet + sign message | no |
| `(vendor)/*` | P-07…P-12 | Server | vendor reads with session cookie | filters, events, editors, refund signing | no |

Fallbacks ([Phase 3 §12](phase-3-information-architecture.md)): unknown IDs → P-13; another vendor's resource → P-13; `(vendor)` without session → `/signin?next=` (validated internal path); paid invoice at `/pay/[id]` → redirect `/receipt/[id]`.

### 5.3 Layouts

| Layout | Behaviour |
|---|---|
| `app/layout.tsx` | Query and theme providers; request-ID-aware error reporting |
| `(public)/layout.tsx` | Wallet context; the `Connection` points at the backend RPC proxy for the intent's network, never a keyed RPC URL (BR-10) |
| `(vendor)/layout.tsx` (G3) | Server-side session check via existing `verify-session-token`; redirect to `/signin?next=`; wallet context; vendor events |

### 5.4 Providers and contexts

| Provider | Scope | Reason |
|---|---|---|
| `QueryProvider` | root | Server state (host rule) |
| `WalletProvider` | `(public)`, `(vendor)` | Wallet Standard auto-detect (Phantom, Solflare); `autoConnect` only for previously approved wallets |
| `NetworkContext` | inside `WalletProvider` | Intent network selects the `Connection` endpoint for wallet, quote and status |
| `VendorEventsProvider` | `(vendor)`, G3 | One SSE connection per tab; invalidates query keys |

No global store. The checkout's quote lifecycle is a `useReducer` local to the checkout island:

```
idle → scanning → choosing → locking → locked → signing → submitted → confirming → terminal
                                ↑                    |
                                └──── refresh ←──────┘ (expired / rejected / blockhash expired)
```

### 5.5 Hooks (`lib/hooks/`)

| Hook | Contracts | Behaviour |
|---|---|---|
| `use-fx.ts` | IC-01 | `GET /api/fx`, `staleTime` 30 s |
| `use-create-invoice.ts` | IC-04 | mutation; sends `Idempotency-Key` from form instance |
| `use-wallet-scan.ts` | IC-07 | mutation keyed `[intentId, owner]` |
| `use-token-safety.ts` | IC-09 | on-demand, `staleTime` 10 min |
| `use-token-cost.ts` | IC-07 (G2) | on-demand, `staleTime` 15 s |
| `use-quote.ts` | IC-10, IC-11, IC-12 | create/refresh; exposes `remainingMs` from `quote-clock` |
| `use-pay.ts` | IC-11 | `signTransaction` → submit the signed transaction to the backend (which checks expiry and broadcasts); guards double activation |
| `use-payment-status.ts` | IC-13 | poll 2 s → backoff 10 s; stops on terminal |
| `use-preview-scan.ts` | IC-15 | read-only scan |
| `use-wallet-sign-in.ts` | IC-21 (G3) | nonce → `signMessage` → Server Action |
| `use-ledger.ts` | IC-22, IC-23 (G3) | infinite query; URL-param filters |
| `use-refund.ts` | IC-24 (G4) | build → sign → verify |
| `use-copy.ts` | IC-05, IC-16 | clipboard with fallback |

Follow the repo's `codemod:extract-hooks` conventions.

### 5.6 Component organisation

- Feature folders under `components/` own the sections of one feature.
- Anything used by two features moves to `components/common/`.
- Pages compose feature components and pass server-fetched data down; feature components do not fetch on the server.
- Primitives come from `components/ui` (Base UI). Radix and React Aria are banned by lint.

### 5.7 Constants

| File | Holds |
|---|---|
| `lib/constants.ts` | `ROUTES` (every P-* path), `QUERY_KEYS` root |
| `lib/money/constants.ts` | Per-currency minor units, min/max amounts (mirrors backend config) |
| `lib/pay/constants.ts` | `QUOTE_SAFETY_MARGIN_MS = 3000`, poll intervals, countdown announcement points (30 s, 10 s, 0), safety-level copy, error-code → message map, faucet URLs, sample mainnet address, attribution wording + URL, copy-feedback duration (2 s) |

### 5.8 Utilities

| File | Function | Rule |
|---|---|---|
| `lib/money/parse.ts` | fiat string → minor-unit `bigint` | Rejects excess decimals; never `parseFloat` |
| `lib/money/format.ts` | minor units + decimals → localised string | String path for `bigint`; never `Number` on base units |
| `lib/pay/quote-clock.ts` | server clock offset from response `Date`; `remainingMs(expiresAt)` | Never extends time locally |
| `lib/pay/urls.ts` | `checkoutUrl`, `receiptUrl`, `blinkUrl`, `solanaPayUrl`, `solscanTxUrl(network, sig)` | The only URL builders |
| `lib/solana/wallet.ts` | Phantom/Solflare deep links | Preserve current checkout URL |
| `lib/solana/connection.ts` | network → backend RPC proxy `/api/rpc/{network}`; never a keyed RPC URL (BR-10) | |

### 5.9 Code splitting and performance

| Item | Rule |
|---|---|
| Wallet modal, QR | `next/dynamic`, `ssr: false` for wallet modal |
| Preview (S-02.7), funding (S-02.8) | Loaded on demand |
| `(vendor)` bundle | Never shipped to buyers |
| Stage code | Never on checkout |

| Budget | Target |
|---|---|
| Checkout LCP (mobile 4G) | ≤ 2.5 s |
| Checkout first-load JS (excl. wallet chunk) | ≤ 180 kB gzip |
| Scan → first options | ≤ 2 s p75 |
| Quote lock (mainnet) | ≤ 1.5 s p75 |
| Signature → receipt (devnet) | ≤ 15 s p75 |

### 5.10 Assets

- CoinGecko brand-kit mark in `public/brand/coingecko/` — official files only.
- Token logos from CoinGecko responses through `next/image` with `images.remotePatterns` for CoinGecko/GeckoTerminal image hosts; missing logo → symbol initials via existing `initials` util.
- Wallet logos from the wallet adapter.

---

## 6. Phase 7b Implementation — Backend

Source: [Phase 7b](phase-7b-backend-architecture.md). Follows `backend/.claude/CLAUDE.md`.

### 6.1 Module map

```
backend/src/
├── common/
│   ├── enums/   + money.ts, pay.ts, external.ts; cache.ts gains TTL keys
│   ├── repos/   + invoice.repo.ts, quote.repo.ts, payment.repo.ts, receipt.repo.ts
│   │              (G3) vendor.repo.ts, pay-link.repo.ts
│   │              (G4) settlement.repo.ts, refund.repo.ts, offramp.repo.ts
│   ├── config/  env.validation.ts += LIVE_ENABLED, QUOTE_TTL_MS, SLIPPAGE_BPS, SAFETY_*,
│   │              VERIFY_WINDOW_MS, (G5) RECEIPT_SIGNING_KEY
│   └── security/ (G3) @CurrentVendor(), reuse JwtAuthGuard
├── lib/         money.ts, safety.ts, ranking.ts, (G5) receipt-proof.ts — pure, no Nest
└── modules/
    ├── core/    starter: auth, users, stats, health — untouched
    └── pay/
        ├── market/        CoinGeckoClient + MarketService
        ├── routing/       JupiterClient + RoutingService
        ├── invoices/
        ├── checkout/
        ├── settlement/
        ├── verification/  VerifierService + VerificationWorker
        ├── receipts/
        ├── actions/
        ├── preview/
        ├── vendor-auth/   G3
        ├── vendor/        G3 (+ G4 settlement rule, refunds, statements)
        ├── offramp/       G4 — interface only until provider research
        └── machine/       G5 — interface only until x402 research
```

Each module: `dto/`, `<x>.controller.ts` (if HTTP), `<x>.service.ts`, `<x>.module.ts`. Split files above ~150 lines.

### 6.2 Data model build order

Build the G1 models first; add later-generation models in their own migrations when scheduled.

| Order | Model / enum | Gen |
|---|---|---|
| 1 | `Network`, `FiatCurrency`, `IntentStatus`, `PaymentStatus`, `SafetyLevel` | G1 |
| 2 | `PaymentIntent` (incl. `idempotencyKey` unique, `reference` unique, `fxRateScaled`, `usdcTargetMinor`, `usdcReceivedMinor`) | G1 |
| 3 | `QuoteSnapshot` (incl. per-quote `reference` unique, `expiresAt`, `premiumBps?`) | G1/G2 |
| 4 | `Payment` (incl. `quoteId` unique, `signature` unique) | G1 |
| 5 | `Receipt` (`intentId` unique — enforces INV-5) | G1 |
| 6 | `Vendor`, `PayLink`, `PayLinkState` | G3 |
| 7 | `SettlementRule`, `Refund`, `RefundStatus`, `OfframpOrder` | G4 |

Full schema: [Phase 7b §2](phase-7b-backend-architecture.md). Optional `vendorId`, `payLinkId`, `settlementRuleId` columns on `PaymentIntent` may be added with their generation's migration. All money columns are `BigInt`; DTOs expose them as strings (`@ApiProperty({ type: String, format: 'int64' })`). SIWS nonces live in Redis.

### 6.3 The money boundary

`backend/src/lib/money.ts` is the only place a decimal becomes a `bigint`:

```
decimalToScaled(value, scale): bigint            // string parsing, never float maths
fiatToUsdcMinor(fiatMinor, fiatDecimals, fxScaled): bigint   // ceil, vendor's favour
usdcToTokenBaseUnits(usdcMinor, priceUsdScaled, decimals): bigint   // ceil (devnet)
premiumBps(costUsdMinor, targetUsdMinor): number
```

The CoinGecko client parses raw response bodies with a reviver that keeps price fields as strings until they reach `decimalToScaled`. Property-test rounding direction and boundary decimals 0, 6 and 9.

### 6.4 Endpoints for the build window

All under `/api`, wrapped by `ResponseInterceptor`, each controller method with `@ApiEnvelope(Dto)`.

| Method & path | Purpose | Contracts |
|---|---|---|
| `GET /fx` | FX table per USDC + amount limits | IC-01 |
| `POST /invoices` + `Idempotency-Key` | Create intent | IC-04 |
| `GET /pay/{id}` | Public intent projection | S-02.1 |
| `POST /pay/{id}/scan` `{ owner }` | Ranked coverable tokens + excluded | IC-07 |
| `GET /tokens/{mint}/safety` | Safety level + reasons | IC-09 |
| `GET /tokens/{mint}/cost?intentId=` | Routed premium (G2) | IC-07 |
| `POST /pay/{id}/quotes` `{ owner, mint }` | Quote + unsigned transaction | IC-10…12 |
| `POST /pay/{id}/payments` `{ quoteId, signedTransaction }` | Reject if quote expired (INV-2), broadcast, record signature | IC-11 |
| `POST /rpc/{network}` | Allow-listed RPC proxy for the wallet adapter | BR-10 |
| `GET /pay/{id}/status` | Status, remaining, payments | IC-13 |
| `GET /receipts/{id}` | Receipt projection | P-03 |
| `POST /preview/scan` `{ address }` | Read-only mainnet scan (tighter throttle) | IC-15 |
| `GET/POST/OPTIONS /actions/pay/{id}` | Blink (Actions CORS) | E-02 |
| `GET /actions.json` | Action rules; excluded from the `/api` prefix so it is served at the domain root | E-01 |
| `GET/POST /solana-pay/{id}` | Solana Pay transaction request | E-04 |

Deferred endpoints (G3–G5) are listed in [Phase 7b §4](phase-7b-backend-architecture.md); do not implement them in the build window.

Error envelope codes (`common/enums/pay.ts`): `VALIDATION`, `NOT_FOUND`, `INVOICE_NOT_PAYABLE`, `QUOTE_EXPIRED`, `PRICE_UNAVAILABLE`, `ROUTE_UNAVAILABLE`, `RPC_UNAVAILABLE`, `RATE_LIMITED` (+ `retryAfter`), `INSUFFICIENT_BALANCE`, `REFUND_EXCEEDS`, `SPLIT_INVALID`.

### 6.5 Pipelines

**Scan (G1, G2)**

```
owner, intent → network
  MAINNET: CoinGecko /onchain/wallets/{owner}/balances?networks=solana   (1 call, per_page 100)
  DEVNET:  RPC getParsedTokenAccountsByOwner + getBalance; mainnet prices for SOL/USDC
→ coverable = value ≥ usdcTarget
→ excluded  = price null ("Can't price") | not routable ("Can't swap")
→ top 8 by value: safety = lib/safety(tokenInfo(mint))        // 10 min cache
→ G2 top 8: premium = order(mint→USDC, ExactOut, target).inAmount × price
→ rank = lib/ranking (safety, premium, value)
```

**Quote (G1)**

```
re-price mint (token price + 24h + reserve)
MAINNET: order = /swap/v2/order?swapMode=ExactOut&amount=target   → inBaseUnits
         build = /swap/v2/build ExactIn, amount = ceil(inBaseUnits × (1 + SLIPPAGE_BPS)),
                 destinationTokenAccount = vendor USDC ATA, taker = owner
         tx = v0: [create vendor ATA if missing] + build.instructions + 0-lamport self-transfer carrying the reference (read-only key; Memo rejects non-signer accounts)
DEVNET:  inBaseUnits = usdcToTokenBaseUnits(...) for SOL, or target for USDC
         tx = transfer + reference key
store lastValidBlockHeight; persist QuoteSnapshot { expiresAt = now + QUOTE_TTL_MS }
return { quoteId, inBaseUnits, outUsdcMinor, premiumBps, expiresAt, transaction (base64) }
```

Add the `reference` on an appended instruction; never edit Jupiter's swap instruction.

**Verification (G1)**

```
for each PENDING payment, until VERIFY_WINDOW_MS:
  sig = signature ?? findReference(quote.reference, 'confirmed')
  tx  = getTransaction(sig, { maxSupportedTransactionVersion: 0 })
  (INV-2 enforced at submission; blockhash lastValidBlockHeight bounds late landing; no grace window)
  MAINNET: delta = post − pre USDC on vendor ATA   (never validateTransfer on swaps)
  DEVNET:  same BigInt delta helper on getTransaction meta: reference in account keys, meta.err null, destination SOL (lamports) or USDC (owner + mint) post − pre ≥ quote.inBaseUnits. No validateTransfer: it needs bignumber.js (not a direct dependency) and decimal amounts; one helper serves both networks (decided 5 Dec)
  payment → CONFIRMED | SHORT | UNMATCHED
  intent: Σ confirmed deltas vs target → PAID | PARTIAL; first PAID writes Receipt (unique)
  later payments on PAID intent → DUPLICATE
```

Runs in-process with a Redis lock per payment. On Vercel, `VerifierService.verifyPending()` is also triggered by the status endpoint and by a Vercel Schedules sweep every minute (`schedules` in vercel.json; Cron Jobs are legacy).

### 6.6 External clients

| Client | Env | Cache | Limits |
|---|---|---|---|
| CoinGecko | `COINGECKO_API_BASE_URL`, `COINGECKO_API_KEY` (`x-cg-pro-api-key`) | prices 20 s, FX 30 s, token info 10 min, balances 15 s | 500 RPM; honour `Retry-After` on 429; ≤ 12 credits per checkout |
| Jupiter | `JUPITER_API_BASE_URL`, `JUPITER_API_KEY` | order 10 s keyed (mint, target) | backoff on 429 |
| Solana RPC | `SOLANA_DEVNET_RPC_URL`, `SOLANA_MAINNET_RPC_URL` (Helius) | none | retry with jitter |

Each call: Prometheus `external_call_duration_seconds{service,op}`, outcome counter, OTel span, log line with request ID. External paths live only in `common/enums/external.ts`.

### 6.7 Security

- Keys only in validated env; never logged.
- `@nestjs/throttler` with Redis storage on public endpoints; `/preview/scan` tighter.
- Destination validation rejects token mints and program IDs.
- Actions CORS headers only on action routes.
- (G3) SIWS nonce single-use, 5 min TTL, message binds domain + purpose; session = existing RS256 JWT with `sub = vendorId`, `wallet`; vendor queries scoped by `vendorId`, 404 on mismatch.
- (G5) receipt signing key separate from JWT keys; public half at `/.well-known/anypay-receipt-key`.

---

## 7. Contract Workflow (Backend → Frontend)

1. Backend: add or change a DTO; annotate the controller method with `@ApiEnvelope(Dto)`.
2. Backend: `pnpm openapi` → commit `openapi.json` (owner commits; this prompt never commits).
3. Frontend: `pnpm contract` → regenerates `lib/contract/`.
4. Frontend: import endpoints and schemas from `@/lib/contract`; compose hand-written Zod with `.extend` / `.pick` in `lib/validations/`.
5. Gate: `pnpm openapi:check` (backend) and `pnpm contract:check` (frontend) must pass.

A response without `@ApiEnvelope` reaches the frontend as `Endpoint<unknown>`; treat that as a blocking defect (QA-L03).

Until a backend endpoint exists (the backend has no stub controllers, rule 8), the frontend builds UI and behaviour against the shapes in [Phase 7b §4](phase-7b-backend-architecture.md) and wires data only once the endpoint lands in `openapi.json`; code never declares a parallel type. Endpoints land in the order the frontend needs them (`docs/TEAM_BRIEFING.md` §4).

---

## 8. Phase 8 Implementation — Sprint Breakdown

Timeline: **1 week**, 5–11 Dec 2026. Who builds each row (from 7 Dec, two people: Emmanuel owns all of `backend/`, including CoinGecko `market/`, safety, ranking, scan, preview, Blinks and the Solana Pay request; cage4d owns all of `frontend/` plus QA and the video) is set in `docs/TEAM_BRIEFING.md` §4 and §11; the "Backend" rows below are Emmanuel's and the "Frontend" rows are cage4d's. Submit 11 Dec; hard deadline 15 Dec 23:59 UTC (16 Dec 00:59 WAT). Source: [Phase 8 §3](phase-8-implementation-roadmap.md).

### Priority order

1. Money boundary, Prisma G1 models, FX, create invoice
2. Market client, safety rules, scan
3. Devnet quote → transfer → verification → receipt
4. Checkout and receipt UI, attribution, network disclosure
5. Mainnet preview
6. Mainnet Jupiter path and delta verifier
7. G2 routed premium
8. Blink, `actions.json`, Solana Pay transaction request
9. Error states and outage handling
10. Deploy, fresh-browser E2E, README, video

### Fri 5 Dec — M1 "Invoice exists"

| Side | Build | IDs |
|---|---|---|
| Backend | Vercel staging; Neon + Upstash; G1 Prisma models; `lib/money`; CoinGecko client + cache; `GET /fx`; `POST /invoices`; `@ApiEnvelope` everywhere | F-01, BR-2, BR-11 |
| Frontend | `pnpm contract`; `components/ui` primitives P-01 needs; `lib/money`; P-01; wallet provider | P-01, S-01.1, S-01.2, S-01.3 (QR later), S-02.2, IC-01…IC-06, IC-16, IC-31 |

Exit: `POST /invoices` returns link + reference; P-01 shares it.

### Sat 6 Dec — M2 "Long tail visible"

| Side | Build | IDs |
|---|---|---|
| Backend | Scan (balances + safety + ranking); `GET /tokens/{mint}/safety`; devnet quote engine; `POST /preview/scan` | F-02, F-05, BR-6, BR-7 |
| Frontend | P-02 summary, token options, preview; attribution; network disclosure | S-02.1, S-02.2, S-02.3, S-02.7, S-X.1, S-X.2, IC-07, IC-08, IC-09, IC-15 |

Exit: preview of a real mainnet wallet shows ranked, badged tokens with attribution.

### Sun 7 Dec — M3 "Devnet paid"

| Side | Build | IDs |
|---|---|---|
| Backend | Devnet transaction + verification worker + receipts | F-03, F-07, INV-1, INV-2, INV-4, INV-5 |
| Frontend | Locked quote + countdown; payment progress; devnet funding; QR | S-02.4, S-02.5, S-02.8, S-01.3 (QR), IC-10…IC-13 |

Exit: a devnet payment reaches PAID by server verification; receipt with Solscan link.

### Mon 8 Dec — M4 "Mainnet path proven"

| Side | Build | IDs |
|---|---|---|
| Backend | Jupiter `/order` + `/build` + reference self-transfer + delta verifier; `GET /tokens/{mint}/cost` | BR-5, INV-6 |
| Frontend | P-03 receipt; error states; G2 premium copy | P-03, S-03.1, S-03.2, S-03.3, S-X.3, IC-17, IC-32, F-19 |

Exit: one small real mainnet payment from a team wallet verified by delta.

### Tue 9 Dec — M5 "Every surface"

| Side | Build | IDs |
|---|---|---|
| Backend | Blink actions + `actions.json` + Solana Pay transaction request; deploy backend | F-04, E-01, E-02, E-04 |
| Frontend | Deploy frontend; Blink panel test; P-13, P-14 | P-13, P-14 |

Exit: Blink and QR both pay an invoice. Depends on the 6 Dec domain decision for E-01/E-02 hosting.

### Wed 10 Dec — M6 "Judge-ready"

| Side | Build |
|---|---|
| Backend | Fresh-browser E2E on live URLs; fixes |
| Frontend | README (setup, endpoints, screenshots); record demo |

Exit: the Definition of Done passes from the README on a fresh browser.

### Thu 11 Dec — M7 "Submitted"

| Side | Build |
|---|---|
| Backend | Submit (team lead, once) |
| Frontend | Final video, credits |

### Dependencies and sequencing

- Frontend typed calls depend on backend `@ApiEnvelope` + `pnpm openapi` + `pnpm contract`.
- Blink hosting depends on the 6 Dec domain decision.
- M4 needs a funded team wallet and the Jupiter key.
- G3 depends on SIWS; G4 refunds depend on G3 ownership; G4 cash-out depends on provider research; G5 machine payments depend on x402 research.

### Risks to watch daily

| Risk | Mitigation |
|---|---|
| CoinGecko 429 during judging | Caching, credit cap per checkout, backoff, throttled preview |
| Jupiter `/build` behaviour change | Preflight before demo; devnet path independent of Jupiter |
| Serverless worker not kept alive | Verification on status poll + Vercel Schedules sweep |
| Float creeping into money | Single boundary, property tests, review |
| Read as a re-skinned Wallet recipe | Lead with invoice → settle → verify; never copy recipe code |
| Judge's wallet on wrong network | Network disclosure, wallet hints, faucet guidance |
| Blink not unfurling on X | Render the Blink on our checkout page (dial.to is paused) |
| Scope creep from G3–G5 | Phase 8 statuses; build only G1 + G2 cost |

---

## 9. Phase 9 Implementation — QA Checklist

Source: [Phase 9](phase-9-qa-checklist.md) — **155 items**. An item applies when its feature is Scheduled or later; Deferred items stay listed. A feature is **Verified** when every applicable item passes.

| Category | Items | Scope | Gate for |
|---|---|---|---|
| A. Invariants (money correctness) | 18 | QA-A01…A18 | Every payment feature |
| B. Hackathon compliance | 10 | QA-B01…B10 | Submission |
| C. Flow completeness | 30 | QA-C01…C30 | Each flow F-* |
| D. State coverage | 10 | QA-D01…D10 | Each page and section |
| E. Error handling | 8 | QA-E01…E08 | Every external call |
| F. Loading & performance | 11 | QA-F01…F11 | Checkout, receipt |
| G. Accessibility (WCAG 2.2 AA) | 20 | QA-G01…G20 | Every page |
| H. Responsiveness & devices | 8 | QA-H01…H08 | P-01 → P-03 |
| I. Behavioural consistency | 6 | QA-I01…I06 | Cross-surface |
| J. Security | 9 | QA-J01…J09 | Both apps |
| K. Scalability & operations | 7 | QA-K01…K07 | Backend |
| L. Frontend readiness & DX | 7 | QA-L01…L07 | Every merge |
| M. SEO | 3 | QA-M01…M03 | Public pages |
| N. Cross-browser | 4 | QA-N01…N04 | Launch |
| O. Maintainability | 4 | QA-O01…O04 | Every merge |

### Build-window priorities

Run these before calling the hackathon build done:

- **Money:** QA-A01–A06, A13–A18.
- **Compliance:** all of QA-B.
- **Flows:** QA-C01–C19, C29, C30 (C20–C28 belong to Deferred flows).
- **States:** all of QA-D except D07 (G3).
- **Accessibility:** QA-G01–G11, G16–G20 on P-01 → P-03.
- **Devices:** QA-H01–H07.
- **Security:** QA-J01–J06, J09.

### Accessibility verification

- Keyboard-only pass through P-01 → P-02 → P-03 (create, connect, choose, sign, receipt).
- Screen-reader pass with VoiceOver iOS and NVDA (QA-G20).
- Announcements: countdown at 30 s, 10 s, expiry only (QA-G04); status transitions with focus moved to the outcome (QA-G06).
- Safety and premium conveyed in words (QA-G03); disabled sign control exposes its reason (QA-G05).
- WCAG 2.2 additions: target size (2.5.8), focus not obscured (2.4.11), no dragging (2.5.7), consistent help (3.2.6), redundant entry (3.3.7), accessible authentication (3.3.8).

### Performance targets

Per [§5.9](#59-code-splitting-and-performance) and QA-F01…F11. Measure on a mid-range mobile profile over 4G.

### Browser compatibility

Chrome, Safari, Firefox, Edge (latest desktop); Safari iOS; Chrome Android; Phantom and Solflare in-app browsers. Confirm `BigInt` support in all (QA-N04).

### Responsive behaviour verification

P-01 → P-03 complete at 390 px and 1440 px with no action lost (QA-H01, QA-H08); mobile wallet deep links preserve the checkout URL (QA-H05).

### Interaction contract completeness

For each Scheduled IC (Phase 8 §10): every state listed in Phase 6 reachable; keyboard support as specified; ARIA as specified; validation and error copy from constants.

---

## 10. Code Patterns and Standards

### 10.1 Page and component conventions

- Pages are Server Components that read data and pass it to feature components; client islands are the smallest component that needs interactivity.
- Feature components live in the feature folder ([§5.6](#56-component-organisation)); shared ones move to `components/common/`.
- No visual templates are defined here; each page's look comes from the pagecraft hand-off ([§3](#3-visual-design-hand-off)).
- Every dynamic public page exports metadata with `robots: { index: false }` except `/` and `/verify`.

### 10.2 Hook patterns

```ts
// lib/hooks/use-payment-status.ts — pattern, not final code
export function usePaymentStatus(intentId: string) {
  return useQuery({
    queryKey: [...QUERY_KEYS.pay, intentId, 'status'],
    queryFn: () => apiClient(endpoints.payStatus, { params: { id: intentId } }),
    refetchInterval: (q) => (isTerminal(q.state.data?.status) ? false : nextInterval(q)),
  });
}
```

- Query keys from `QUERY_KEYS`; intervals from `lib/pay/constants.ts`.
- `staleTime` matches the backend cache TTL for the same data.
- Mutations that must not double-fire (create invoice, pay) guard with an in-flight flag and an idempotency key.

### 10.3 API integration patterns

- Endpoints and schemas from `@/lib/contract`; never a hand-written parallel type.
- Server reads through `lib/api-server.ts` (session cookie forwarding for `(vendor)`).
- Client calls through `lib/api-client.ts`, which unwraps the envelope and throws a typed error carrying `code`, `retryAfter`, `requestId`.
- Backend controllers return domain objects; `ResponseInterceptor` wraps them. Never build `{ status, data, message }` by hand.
- Backend services accept DTOs and throw `HttpException`s with codes from `common/enums/pay.ts`; repositories wrap Prisma calls and rethrow `RepoError`.

```ts
// backend pattern — controller (HTTP only)
@Post(':id/quotes')
@ApiEnvelope(QuoteDto)
create(@Param('id', uuidPipe) id: string, @Body() dto: CreateQuoteDto) {
  return this.checkout.createQuote(id, dto);
}
```

### 10.4 Error handling

| Layer | Rule |
|---|---|
| External client | Map 429 → `RATE_LIMITED` with `retryAfter`; 5xx/timeouts → `PRICE_UNAVAILABLE` / `ROUTE_UNAVAILABLE` / `RPC_UNAVAILABLE` |
| Service | Business violations → `INVOICE_NOT_PAYABLE`, `QUOTE_EXPIRED`, `INSUFFICIENT_BALANCE`, `VALIDATION` |
| Filter | `HttpExceptionFilter` sanitises 5xx and logs with request ID |
| Frontend | Error code → plain message from `lib/pay/constants.ts` via S-X.3; retry honours `retryAfter` (IC-32) |
| Boundary | `app/error.tsx` and `global-error.tsx` show request ID, never stack traces |

Never substitute stale or invented values when a source fails (BR-8).

### 10.5 Loading states

- Each state named in Phase 4/5 is implemented as behaviour: what the user is told and what is disabled.
- Token options load progressively: options first, per-item safety and premium resolve with per-item busy state.
- Payment progress shows elapsed time while confirming.
- No loading state blocks an action that does not depend on the loading data (e.g., invoice creation proceeds while the indicative USDC amount loads).

### 10.6 Empty states

| Where | Behaviour |
|---|---|
| Token options | Nothing covers the bill → closest balances (G2 top-up Deferred) |
| Devnet wallet | No funds → faucet guidance and re-scan on focus (S-02.8) |
| Preview | Wallet holds no SPL tokens → say so, offer the sample |
| Ledger, links, statements (G3/G4) | Per Phase 3 §11 |

### 10.7 Copy rules

- Money always with currency; each amount labelled with what it represents ("the bill", "you pay", "the seller receives").
- Status words per Phase 3 §5; never enum names.
- Network disclosed on every payment surface.
- Shortened addresses: first 4 + last 4, full value copyable.
- All repeated strings live in constants.

---

## 11. Testing Strategy

### 11.1 Unit test coverage targets

| Area | Target | Tool |
|---|---|---|
| `backend/src/lib/money.ts` | 100 % branches + property tests | Jest |
| `backend/src/lib/safety.ts`, `ranking.ts` | 100 % rules | Jest |
| Intent/payment state machine | Every transition | Jest |
| `frontend/lib/money/*` | 100 % branches | Vitest |
| `frontend/lib/pay/urls.ts`, `quote-clock.ts`, error mapping | All branches | Vitest |

### 11.2 Integration test priorities

1. Idempotent invoice creation (same key → same intent).
2. Unique receipt under concurrent verification (INV-5).
3. Redis verification lock across two workers.
4. CoinGecko and Jupiter clients against recorded real responses (never invented fixtures).
5. Quote expiry rejection (INV-2).

Backend integration uses Testcontainers (Postgres + Redis). HTTP E2E uses `test/apitest.ts` with external clients stubbed at the client boundary.

### 11.3 Component tests (frontend)

- Token selector radio-group semantics and keyboard (IC-07).
- Countdown announcements at 30 s, 10 s, expiry (IC-10).
- Sign control disabled reasons (IC-11).
- Risky acknowledgement resets on selection change (IC-08).

### 11.4 E2E scenarios

| # | Scenario | Covers |
|---|---|---|
| E2E-1 | Create NGN invoice → preview a mainnet wallet → pay on devnet → receipt with Solscan link | F-01, F-05, F-02, F-03 |
| E2E-2 | Let a quote expire → signing blocked → refresh → pay | F-07 |
| E2E-3 | CoinGecko unavailable → plain error, no stale prices, retry after `retryAfter` | F-19 |
| E2E-4 | Open a paid invoice's checkout → redirect to receipt | Phase 3 §12 |
| E2E-5 | Pay via the Blink panel on the checkout page (manual, recorded) | F-04 |

Heavy jobs (E2E runs, full test suites, builds) run one at a time on the shared machine; check running jobs first.

### 11.5 Accessibility testing

- Automated checks on P-01, P-02 (each state), P-03, P-13, P-14.
- Manual keyboard and screen-reader passes per [§9](#accessibility-verification).

### 11.6 Invariant tests

Each of INV-1…INV-6 has a test named after it (e.g. `INV-2 rejects payment after quote expiry`). INV-7…INV-12 tests are written when their features are scheduled (QA-L07).

---

## 12. Pre-Merge Checklist

Frontend (`frontend/`):

- [ ] `pnpm type-check`
- [ ] `pnpm lint`
- [ ] `pnpm contract:check`
- [ ] Unit/component tests for touched `lib/` and components
- [ ] No inline routes, durations, enums or repeated copy (QA-L04)
- [ ] No JSX in `lib/` (QA-L05)
- [ ] No new dependency without stackcraft record and approval (QA-L06)
- [ ] Page reviewed rendered, after owner-approved visual concept ([§3](#3-visual-design-hand-off))

Backend (`backend/`):

- [ ] `pnpm type-check`
- [ ] `pnpm lint`
- [ ] `pnpm test`
- [ ] `pnpm test:e2e -- --detectOpenHandles`
- [ ] `pnpm test:integration` (Docker running)
- [ ] `pnpm openapi:check`; if DTOs changed, `pnpm openapi` then frontend `pnpm contract`
- [ ] Prisma touched only in `common/repos/`
- [ ] Every new controller method has `@ApiEnvelope`

Both:

- [ ] Phase 8 §10 status updated for every feature touched
- [ ] No feature removed from any phase file without an explicit owner instruction naming it

---

## 13. Deployment Readiness

| Item | Check |
|---|---|
| Env | Validated at boot on both deploys; `.env.example` complete; no keys in git history (QA-B01) |
| Database | Neon `DATABASE_URL`; migrations applied |
| Redis | Upstash `REDIS_URL` as `rediss://` (ioredis) |
| RPC | Helius URLs for devnet and mainnet, never public RPC (QA-B09) |
| Blinks | `actions.json` reachable at the chosen domain root; Actions CORS on action routes |
| Verification | Schedules sweep active (QA-K02) |
| Live mode | `LIVE_ENABLED` decided for the judged deployment |
| Preflight | `pnpm --filter anypay-backend preflight` green on the day |
| Observability | Metrics on the admin port; request ID flows frontend → backend → logs (QA-K04) |
| Submission | README complete (QA-B04); demo ≤ 3 min (QA-B08); submitted once (QA-B10) |

---

## 14. Deferred Generations (G2 top-up, G3–G5)

Specified in full, not built in this window. When one is scheduled, change its status in [Phase 8 §10](phase-8-implementation-roadmap.md) and build from these sources:

| Generation | Features | Spec sources | Revisit trigger |
|---|---|---|---|
| G2 top-up | F-08, S-02.6, IC-14, INV-7 | Phase 2 F-08; Phase 5 S-02.6; Phase 7b §2 (per-quote reference) | After results, 22 Dec 2026 |
| G3 vendor | F-09…F-12; P-04, P-06…P-09; S-04.1, S-06.1, S-07.*, S-08.1, S-08.3, S-09.*; IC-19, IC-21…IC-23, IC-25…IC-27; INV-8 | Phase 2; Phase 4; Phase 7 `(vendor)`; Phase 7b `vendor-auth/`, `vendor/` | After results, 22 Dec 2026 |
| G4 settlement | F-13…F-16; P-10…P-12; S-03.4, S-08.2, S-10.1, S-11.*, S-12.1; IC-24, IC-28…IC-30; INV-9, INV-10 | Phase 7b `vendor/`, `offramp/` | After G3; cash-out after provider research |
| G5 counterparty | F-17, F-18; P-05; S-03.5, S-05.1; IC-18, IC-20; INV-11, INV-12 | Phase 7b `receipts/` signing, `machine/` | Portable receipts optionally if D1 lands before 10 Dec; machine payments after x402 research |

Unverified as of 5 Dec 2026: NGN off-ramp providers (G4) and x402 protocol details (G5). Both are specified as interfaces and need research before implementation.

---

## 15. Lookup Table: Where to Find What

| I need… | Go to |
|---|---|
| Why a rule exists | [Phase 1 §10–§11](phase-1-product-vision.md) |
| What happens when X fails | [Phase 2](phase-2-experience-maps.md), the flow's Failure/Recovery paths |
| Who can reach a route | [Phase 3 §3–§4](phase-3-information-architecture.md) |
| User-facing term for an internal concept | [Phase 3 §5](phase-3-information-architecture.md) |
| A page's states | [Phase 4](phase-4-page-blueprints.md) |
| A section's data and behaviour | [Phase 5](phase-5-section-blueprints.md) |
| Keyboard/ARIA/validation for a control | [Phase 6](phase-6-interaction-contracts.md) |
| Where a frontend file goes | [Phase 7](phase-7-frontend-architecture.md) |
| Prisma model, endpoint, pipeline, external client | [Phase 7b](phase-7b-backend-architecture.md) |
| Build status, sprint day, risks | [Phase 8](phase-8-implementation-roadmap.md) |
| QA items | [Phase 9](phase-9-qa-checklist.md) |
| Environment setup | [SETUP-CHECKLIST](SETUP-CHECKLIST.md) |
| Overview of the whole OS | [README](README.md), [DESIGN-OS-COMPLETE](DESIGN-OS-COMPLETE.md) |
| Phase-by-phase deep index and reading paths | [ARTIFACT_INDEX](ARTIFACT_INDEX.md) |
| First-time orientation | [START_HERE](START_HERE.md) |

---

*AnyPay Design OS · IMPLEMENTATION_PROMPT v1.0 · 5 Dec 2026*
