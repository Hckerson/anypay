# Phase 7 — Frontend Architecture

*AnyPay Design OS · v1.0 · 5 Dec 2026 · Prev: [Phase 6](phase-6-interaction-contracts.md) · Next: [Phase 7b — Backend](phase-7b-backend-architecture.md) · then [Phase 8](phase-8-implementation-roadmap.md)*

Code organisation for `frontend/`, reconciled with `frontend/.claude/CLAUDE.md` (which wins on conflict). Styling organisation follows the host repo and is not specified here. Every path below traces to pages (`P-*`), sections (`S-*`) and contracts (`IC-*`).

---

## 1. Host Conventions Applied

| Host rule | Consequence here |
|---|---|
| One source of truth: `lib/constants.ts` or `lib/<feature>/constants.ts` | Pay constants in `lib/pay/constants.ts`; money rules in `lib/money/constants.ts`; routes in `lib/constants.ts` |
| Reuse `components/ui` (Base UI via shadcn CLI, `base`) and `components/common` first | Primitives added with the shadcn CLI as needed; none hand-rolled |
| TanStack Query for server state | Scan, quote, status, ledger |
| Authenticated mutations = Server Action in `lib/actions/`; authenticated reads = Server Component or GET route | Vendor (G3+) writes via actions; public checkout mutations are unauthenticated client calls to public endpoints |
| `lib/` has no JSX | Hooks, schemas, money, URL builders live in `lib/`; all JSX in `app/` and `components/` |
| Contract layer generated, never edited | Import endpoints and schemas from `@/lib/contract`; `lib/api-routes.ts` only for endpoints the backend doesn't publish (none planned) |
| `pagecraft` owns UI layers; `stagecraft` owns the stage | Look of every page decided at build time through those skills |

## 2. Folder Structure

```
frontend/
├── app/
│   ├── layout.tsx                        root layout (exists): QueryProvider, theme
│   ├── not-found.tsx                     P-13
│   ├── error.tsx                         P-14
│   ├── global-error.tsx                  P-14 (root fallback)
│   ├── actions.json/route.ts             E-01 (only if Blinks are served from the frontend domain)
│   ├── api/actions/pay/[id]/route.ts     E-02 (same condition; proxies to backend)
│   ├── api/actions/l/[slug]/route.ts     E-03 (G3, same condition)
│   ├── (public)/
│   │   ├── layout.tsx                    WalletProvider
│   │   ├── page.tsx                      P-01
│   │   ├── pay/[id]/page.tsx             P-02
│   │   ├── receipt/[id]/page.tsx         P-03
│   │   ├── l/[slug]/page.tsx             P-04  (G3)
│   │   ├── verify/page.tsx               P-05  (G5)
│   │   └── signin/page.tsx               P-06  (G3)
│   └── (vendor)/
│       ├── layout.tsx                    session gate + WalletProvider + vendor events
│       ├── ledger/page.tsx               P-07  (G3)
│       ├── ledger/[id]/page.tsx          P-08  (G3, G4)
│       ├── links/page.tsx                P-09  (G3)
│       ├── statements/page.tsx           P-11  (G4)
│       ├── cash-out/page.tsx             P-12  (G4)
│       └── settings/settlement/page.tsx  P-10  (G4)
├── components/
│   ├── ui/                               Base UI primitives (shadcn CLI, base)
│   ├── common/                           cross-feature: attribution S-X.1, network S-X.2, outage S-X.3, copy IC-16, explorer link IC-17
│   ├── providers/
│   │   ├── query-provider.tsx
│   │   ├── wallet-provider.tsx           ConnectionProvider + WalletProvider + modal
│   │   └── vendor-events-provider.tsx    G3 SSE → query invalidation
│   ├── invoice/                          S-01.*  (IC-01…05, IC-31)
│   ├── pay/                              S-02.*  (IC-06…15)
│   ├── receipt/                          S-03.*  (IC-16…18)
│   ├── links/                            S-04.1, S-09.*  (IC-19, 26, 27)
│   ├── ledger/                           S-07.*, S-08.*  (IC-22…25)
│   ├── settlement/                       S-10.1, S-11.*, S-12.1  (IC-28…30)
│   └── verify/                           S-05.1  (IC-20)
└── lib/
    ├── constants.ts                      ROUTES, query keys root, durations shared app-wide
    ├── contract/                         generated (pnpm contract) — never edit
    ├── api-client.ts / api-server.ts     existing fetch wrappers (envelope unwrap, errors)
    ├── actions/                          Server Actions (G3+): sign-in-wallet, sign-out, links, settlement, cancel-invoice
    ├── hooks/                            use-*.ts (see §6)
    ├── money/                            parse.ts, format.ts, constants.ts (+ *.test.ts) — integer only
    ├── pay/                              constants.ts (safety copy, error-code messages, faucet URLs, sample address, poll intervals), urls.ts (checkout, receipt, blink, solscan), quote-clock.ts
    ├── solana/                           connection.ts (network → backend RPC proxy `/api/rpc/{network}`; never a keyed RPC URL, BR-10), wallet.ts (deep links)
    ├── validations/                      Zod composed over contract schemas: invoice.ts, pay-link.ts, split-rule.ts, refund.ts
    └── types/                            only types not derivable from the contract
```

## 3. Route Structure

| Route | Rendering | Data on server | Client islands |
|---|---|---|---|
| `/` | Server shell | — | invoice form, wallet fill, share |
| `/pay/[id]` | Server Component + islands | `GET /api/pay/{id}` (no cache) | wallet, token options, quote, status, preview, funding |
| `/receipt/[id]` | Server Component | `GET /api/receipts/{id}` (revalidate on tag `receipt:{id}`) | copy, confirming state if not yet verified |
| `/l/[slug]` | Server + island | `GET /api/links/{slug}` | open-amount form |
| `/verify` | Server shell | `GET /.well-known/anypay-receipt-key` (cached) | verifier |
| `/signin` | Server shell | — | wallet + sign message |
| `(vendor)/*` | Server Components | vendor reads with session cookie | filters, events, refund signing, editors |

All dynamic public pages: `export const metadata` with `robots: { index: false }` except `/` and `/verify`.

## 4. Layouts

| Layout | Responsibility (behavioural) |
|---|---|
| `app/layout.tsx` | Root providers (query, theme); request-ID-aware error reporting |
| `(public)/layout.tsx` | Wallet context for public flows; network is per-intent, so the RPC endpoint is chosen inside the provider from the page's intent |
| `(vendor)/layout.tsx` | Verifies session server-side (existing `verify-session-token`), redirects to `/signin?next=`; wallet context; vendor event stream |

## 5. Providers & Contexts

| Provider | Scope | Why |
|---|---|---|
| `QueryProvider` | root | Server state (host rule) |
| `WalletProvider` | `(public)`, `(vendor)` | Wallet Standard auto-detect; `autoConnect` only for previously approved wallets |
| `NetworkContext` | inside `WalletProvider` | The intent's network chooses the `Connection` endpoint; a context because the wallet button, quote and status all need it |
| `VendorEventsProvider` (G3) | `(vendor)` | One SSE connection per tab; invalidates query keys |

No global store. Quote lifecycle is local state in the checkout island (`useReducer`): `idle → scanning → choosing → locking → locked → signing → submitted → confirming → terminal`.

## 6. Hooks (`lib/hooks/`)

| Hook | Contract(s) | Notes |
|---|---|---|
| `use-fx.ts` | IC-01 | `GET /api/fx`, staleTime 30 s |
| `use-create-invoice.ts` | IC-04 | mutation with idempotency key |
| `use-wallet-scan.ts` | IC-07 | mutation keyed by `[intentId, owner]` |
| `use-token-safety.ts` / `use-token-cost.ts` | IC-09, IC-07 (G2) | on-demand, staleTime 10 min / 15 s |
| `use-quote.ts` | IC-10…12 | create/refresh; exposes `remainingMs` from `quote-clock` |
| `use-pay.ts` | IC-11 | `signTransaction` → submit the signed transaction to the backend (which checks expiry and broadcasts); guards double activation |
| `use-payment-status.ts` | IC-13 | polling with backoff from constants; stops on terminal |
| `use-preview-scan.ts` | IC-15 | read-only scan |
| `use-wallet-sign-in.ts` | IC-21 | nonce → signMessage → action |
| `use-ledger.ts` | IC-22, 23 | infinite query, URL-param filters |
| `use-refund.ts` | IC-24 | build → sign → verify |
| `use-copy.ts` | IC-05, 16 | clipboard with fallback |

Hooks are extracted with the repo's `codemod:extract-hooks` conventions.

## 7. Utilities

- `lib/money/parse.ts` — fiat string → minor-unit `bigint`; rejects excess decimals.
- `lib/money/format.ts` — minor units + decimals → localized string via `Intl.NumberFormat` on a `bigint`-safe path (string formatting, never `Number` for token base units).
- `lib/pay/quote-clock.ts` — server clock offset from the response `Date` header; `remainingMs(expiresAt)`.
- `lib/pay/urls.ts` — `checkoutUrl`, `receiptUrl`, `blinkUrl`, `solanaPayUrl`, `solscanTxUrl(network, sig)`.
- `lib/solana/wallet.ts` — Phantom/Solflare deep-link builders.

## 8. Constants

| File | Holds |
|---|---|
| `lib/constants.ts` | `ROUTES` (all P-* paths), `QUERY_KEYS` root |
| `lib/money/constants.ts` | per-currency minor units and min/max amounts (mirrors backend config, read from FX endpoint metadata when available) |
| `lib/pay/constants.ts` | `QUOTE_SAFETY_MARGIN_MS = 3000`, poll intervals, countdown announcement points, safety-level copy, error-code → message map, faucet URLs, sample mainnet address, attribution wording + URL, copy-feedback duration |

## 9. Contexts & Stores

Contexts: `NetworkContext` only (G1), plus the provider contexts above. Stores: none (stated reason required by host rule; none exists).

## 10. API Organisation

- Every request and response shape imported from `@/lib/contract` (generated from `backend/openapi.json`).
- Server reads: `lib/api-server.ts` (existing) with session cookie forwarding for `(vendor)`.
- Client calls: `lib/api-client.ts` (existing) unwraps the envelope and throws typed errors carrying `code`, `retryAfter`, `requestId`.
- Blink route handlers (if frontend-hosted) proxy to backend and add Actions CORS headers from `@solana/actions`.
- Precondition: each backend controller uses `@ApiEnvelope(Dto)` so responses are typed, not `Endpoint<unknown>` ([Phase 7b §6](phase-7b-backend-architecture.md)).

## 11. Component Organisation

Feature folders under `components/` own the sections of one feature; anything used by two features moves to `components/common/`. Pages compose feature components and pass server-fetched data down; feature components never fetch on the server.

## 12. Shared Libraries (already installed; reuse first)

`@base-ui/react`, `@tanstack/react-query`, `@solana/web3.js@1`, `@solana/wallet-adapter-{base,react,react-ui}`, `qrcode.react`, `zod`, `jose`, `@tabler/icons-react`, `motion`. No new dependency is specified by this OS; any proposal goes through `stackcraft`.

## 13. Asset Organisation

- CoinGecko brand-kit mark in `public/brand/coingecko/` (official files only).
- Token logos come from CoinGecko responses (remote) via `next/image` with `images.remotePatterns` for the CoinGecko/GeckoTerminal image hosts; missing logo → symbol initials (existing `initials` util).
- Wallet logos come from the wallet adapter.

## 14. Naming Conventions

- Files kebab-case; components PascalCase exports; hooks `use-*.ts` exporting `useX`.
- IDs from this OS appear in a comment only where a non-obvious rule is enforced (e.g. `// INV-2`).
- Money variables carry their unit: `amountMinor`, `usdcMinor`, `inBaseUnits`.

## 15. Code Splitting & Lazy Loading

- Wallet adapter UI and QR generator load only on routes that use them (`next/dynamic`, `ssr: false` for wallet modal).
- Preview (S-02.7) and funding (S-02.8) load on demand.
- `(vendor)` bundle never ships to buyers.
- Stage (`lib/stage/`, three/gsap) loads only where `stagecraft` places it; never on checkout.

## 16. Performance Strategy

| Target | Budget |
|---|---|
| Checkout LCP (mobile, 4G) | ≤ 2.5 s |
| Checkout JS (first load) | ≤ 180 kB gzip excluding wallet adapter chunk |
| Scan → first options | ≤ 2 s p75 (one CoinGecko call, cached) |
| Quote lock | ≤ 1.5 s p75 (Jupiter `/order` + `/build`) |
| Signature → receipt (devnet) | ≤ 15 s p75 |

Techniques: Server Components for reads; progressive per-token detail; no client re-ranking; query `staleTime` aligned to backend cache TTLs; polling backoff.

## 17. Environment (frontend keys, listed in the root README)

| Key | Exposure | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | public | Backend base URL (exists) |
| `JWT_PUBLIC_KEY` | server only | Verify vendor sessions (exists; G3) |

No RPC URL, CoinGecko key or Jupiter key ever appears in frontend env (BR-10). Wallet-adapter reads go through the backend RPC proxy ([Phase 7b §4](phase-7b-backend-architecture.md)); signed transactions are broadcast by the backend. There is no `frontend/.env.example` (owner decision, 5 Dec); the root README lists these two keys for judges (QA-B04).
