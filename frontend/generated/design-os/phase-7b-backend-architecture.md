# Phase 7b — Backend Architecture

*AnyPay Design OS · v1.0 · 5 Dec 2026 · Prev: [Phase 7 — Frontend](phase-7-frontend-architecture.md) · Next: [Phase 8](phase-8-implementation-roadmap.md)*

**Why this file exists:** the master prompt specifies frontend architecture only. AnyPay's invariants ([Phase 1 §11](phase-1-product-vision.md)) are enforced on the server, so the backend gets its own architecture phase. It follows `backend/.claude/CLAUDE.md`, which wins on any conflict: Controller → Service → Repository → Prisma; Prisma only in `common/repos/`; constants in `common/enums/`; config through `ConfigService`; responses typed with `@ApiEnvelope(Dto)`.

---

## 1. Module Map

```
backend/src/
├── common/
│   ├── enums/            + money.ts, pay.ts (statuses, networks, currencies, safety), cache.ts (+ new TTL keys), external.ts (CoinGecko/Jupiter paths)
│   ├── repos/            + invoice.repo.ts, quote.repo.ts, payment.repo.ts, receipt.repo.ts,
│   │                       vendor.repo.ts (G3), pay-link.repo.ts (G3), settlement.repo.ts (G4),
│   │                       refund.repo.ts (G4), offramp.repo.ts (G4)
│   ├── config/           env.validation.ts += LIVE_ENABLED, QUOTE_TTL_MS, SLIPPAGE_BPS, SAFETY_* thresholds,
│   │                       RECEIPT_SIGNING_KEY (G5), VERIFY_WINDOW_MS
│   └── security/         + vendor session reuses JwtAuthGuard; @CurrentVendor() (G3)
├── lib/                  pure helpers (no Nest)
│   ├── money.ts          decimalToMinor(), ceilDiv(), fiatToUsdcMinor()  ← THE decimal→BigInt boundary
│   ├── safety.ts         rules over token info → { level, reasons[] }
│   ├── ranking.ts        sort by safety, premium, value
│   └── receipt-proof.ts  canonical receipt bytes (G5)
└── modules/
    ├── core/             auth, users, stats, health (starter; untouched)
    └── pay/
        ├── market/       CoinGeckoClient + MarketService (prices, FX, balances, token info) — cached
        ├── routing/      JupiterClient + RoutingService (order ExactOut, build ExactIn) — G1 mainnet, G2 cost
        ├── invoices/     create/read intents (public + vendor projections)
        ├── checkout/     scan, quotes, payment submission, status
        ├── settlement/   transaction assembly (swap or transfer + reference key; G4 splits)
        ├── verification/ VerifierService + VerificationWorker (findReference, deltas, state machine)
        ├── receipts/     public receipt read; G5 signing
        ├── actions/      Blink GET/POST + actions.json
        ├── preview/      read-only mainnet scan
        ├── vendor-auth/  G3 SIWS nonce + verify
        ├── vendor/       G3 ledger, events (SSE), links, cancel; G4 settlement rule, refunds, statements
        ├── offramp/      G4 OfframpProvider interface + adapter (unselected)
        └── machine/      G5 HTTP 402 surface
```

Each `modules/pay/<x>/` holds `dto/`, `<x>.controller.ts` (if HTTP), `<x>.service.ts`, `<x>.module.ts`; files split above ~150 lines.

## 2. Data Model (Prisma)

```prisma
enum Network        { DEVNET MAINNET }
enum FiatCurrency   { NGN USD EUR GBP }
enum IntentStatus   { OPEN PARTIAL PAID UNMATCHED EXPIRED CANCELLED }
enum PaymentStatus  { PENDING CONFIRMED SHORT UNMATCHED DUPLICATE FAILED }
enum SafetyLevel    { SAFE CAUTION RISKY UNKNOWN }
enum PayLinkState   { ACTIVE PAUSED ARCHIVED }                 // G3
enum RefundStatus   { PENDING CONFIRMED FAILED }               // G4

model PaymentIntent {
  id               String        @id @default(uuid())
  idempotencyKey   String        @unique
  network          Network
  status           IntentStatus  @default(OPEN)
  fiatCurrency     FiatCurrency
  fiatMinor        BigInt
  fxRateScaled     BigInt        // fiat units per 1 USDC, scaled 1e6, at creation
  usdcTargetMinor  BigInt        // 6 decimals
  usdcReceivedMinor BigInt       @default(0)
  destination      String        // vendor wallet
  note             String?
  reference        String        @unique   // base58 public key (Solana Pay)
  vendorId         String?                 // G3
  payLinkId        String?                 // G3
  settlementRuleId String?                 // G4 (snapshot at creation)
  createdAt        DateTime      @default(now())
  paidAt           DateTime?
  quotes           QuoteSnapshot[]
  payments         Payment[]
  receipt          Receipt?
  @@index([vendorId, createdAt])
  @@index([status])
}

model QuoteSnapshot {
  id            String   @id @default(uuid())
  intentId      String
  mint          String
  decimals      Int
  inBaseUnits   BigInt
  outUsdcMinor  BigInt
  priceUsdScaled BigInt  // USD per whole token, scaled 1e12, from CoinGecko at quote time
  premiumBps    Int?     // G2
  safety        SafetyLevel
  route         Json?    // Jupiter order summary (mainnet)
  reference     String   @unique   // per-payment reference (G2: each payment its own)
  expiresAt     DateTime
  createdAt     DateTime @default(now())
  @@index([intentId])
}

model Payment {
  id             String        @id @default(uuid())
  intentId       String
  quoteId        String        @unique
  signature      String?       @unique
  payer          String?
  status         PaymentStatus @default(PENDING)
  usdcDeltaMinor BigInt?
  inBaseUnits    BigInt?
  submittedAt    DateTime      @default(now())
  confirmedAt    DateTime?
  @@index([intentId])
  @@index([status, submittedAt])
}

model Receipt {
  id          String   @id @default(uuid())
  intentId    String   @unique
  signatures  String[]
  overpayMinor BigInt  @default(0)
  proof       String?  // G5 signed receipt token
  createdAt   DateTime @default(now())
  refunds     Refund[] // G4
}

model Vendor {                                   // G3
  id             String   @id @default(uuid())
  wallet         String   @unique
  displayName    String?
  defaultCurrency FiatCurrency @default(NGN)
  createdAt      DateTime @default(now())
}

model PayLink {                                  // G3
  id          String       @id @default(uuid())
  vendorId    String
  slug        String       @unique
  label       String
  fiatCurrency FiatCurrency
  fiatMinor   BigInt?      // null = open amount
  state       PayLinkState @default(ACTIVE)
  network     Network
  createdAt   DateTime     @default(now())
}

model SettlementRule {                           // G4 (immutable versions)
  id        String   @id @default(uuid())
  vendorId  String
  splits    Json     // [{ wallet, bps }], Σ bps ≤ 10000, remainder → vendor
  createdAt DateTime @default(now())
}

model Refund {                                   // G4
  id          String       @id @default(uuid())
  receiptId   String
  amountMinor BigInt
  reference   String       @unique
  signature   String?      @unique
  status      RefundStatus @default(PENDING)
  createdAt   DateTime     @default(now())
}

model OfframpOrder {                             // G4
  id         String   @id @default(uuid())
  vendorId   String
  provider   String
  usdcMinor  BigInt
  externalId String?
  status     String
  createdAt  DateTime @default(now())
}
```

Notes: amounts are `BigInt` everywhere; JSON responses serialise them as decimal strings (`@ApiProperty({ type: String, format: 'int64' })`). **Reference rule:** every transaction AnyPay builds (web, Blink, Solana Pay transaction request, machine) carries its **quote's** `reference`, and the verifier looks up `findReference(quote.reference)`; this is what makes several payments per intent distinguishable (INV-7). The **intent's** `reference` exists only for Solana Pay *transfer-request* URLs (wallets without transaction-request support, devnet SOL/USDC only), where no quote exists; the verifier also sweeps it for OPEN/PARTIAL intents. SIWS nonces live in Redis, not Postgres.

## 3. The Money Boundary (`lib/money.ts`)

```
decimalToScaled(value: string | number, scale: bigint): bigint   // CoinGecko decimal → integer, via string parsing, never float math
fiatToUsdcMinor(fiatMinor, fiatDecimals, fxScaled): bigint      // fxScaled = fiat units per 1 USDC × 1e6; ceil — vendor's favour (BR-2)
usdcToTokenBaseUnits(usdcMinor, priceUsdScaled, decimals): bigint // ceil — devnet direct transfer
premiumBps(costUsdMinor, targetUsdMinor): number
```

The only place a decimal becomes a `bigint`. CoinGecko numbers arrive as JSON numbers; the client parses the raw body with a reviver that keeps price fields as strings before `decimalToScaled`. Property-tested (random decimals, rounding direction, boundary decimals 0/6/9).

## 4. Endpoint Catalogue

All under the global `/api` prefix; all responses wrapped by `ResponseInterceptor`; every controller method carries `@ApiEnvelope(Dto)`.

| Method & path | Auth | Purpose | Gen | Used by |
|---|---|---|---|---|
| `GET /fx` | public | FX table for NGN/USD/EUR/GBP per USDC + amount limits | G1 | IC-01 |
| `POST /invoices` (Idempotency-Key) | public / vendor | Create intent | G1 | IC-04 |
| `GET /pay/{id}` | public | Public intent projection | G1 | S-02.1 |
| `POST /pay/{id}/scan` `{ owner }` | public | Coverable, ranked tokens + excluded | G1/G2 | IC-07 |
| `GET /tokens/{mint}/safety` | public | Safety level + reasons | G1 | IC-09 |
| `GET /tokens/{mint}/cost?intentId=` | public | Routed premium | G2 | IC-07 |
| `POST /pay/{id}/quotes` `{ owner, mint }` | public | Quote + unsigned transaction | G1 | IC-10…12 |
| `POST /pay/{id}/payments` `{ quoteId, signedTransaction }` | public | Reject if quote expired (INV-2); broadcast via Helius; record signature | G1 | IC-11 |
| `POST /rpc/{network}` | public (throttled, method allow-list: `getLatestBlockhash`, `getBalance`, `getSignatureStatuses`) | RPC proxy so the browser never sees a keyed RPC URL | G1 | wallet adapter `ConnectionProvider` |
| `GET /pay/{id}/status` | public | Status, remaining, payments | G1 | IC-13 |
| `GET /receipts/{id}` | public | Receipt projection | G1 | P-03 |
| `POST /preview/scan` `{ address }` | public (throttled) | Read-only mainnet scan | G1 | IC-15 |
| `GET /actions/pay/{id}`, `POST /actions/pay/{id}`, `OPTIONS` | public, Actions CORS | Blink | G1 | E-02 |
| `GET /actions.json` (excluded from the `/api` prefix via `setGlobalPrefix(..., { exclude })`, served at the domain root) | public | Action rules | G1 | E-01 |
| `GET /solana-pay/{id}`, `POST /solana-pay/{id}` | public | Solana Pay transaction request (QR) | G1 | E-04 |
| `POST /vendor-auth/nonce`, `POST /vendor-auth/verify` | public | SIWS | G3 | IC-21 |
| `GET /vendor/invoices`, `/summary`, `/{id}`; `POST /vendor/invoices/{id}/cancel` | vendor | Ledger | G3 | P-07, P-08 |
| `GET /vendor/events` (SSE) | vendor | Status events | G3 | S-07.3 |
| `GET/POST/PATCH /vendor/links`; `GET /links/{slug}`; `POST /links/{slug}/invoices` | vendor / public | Pay links | G3 | P-04, P-09 |
| `GET/PUT /vendor/settlement-rule` | vendor | Splits | G4 | IC-28 |
| `POST /vendor/receipts/{id}/refunds` | vendor | Unsigned refund transaction | G4 | IC-24 |
| `GET /vendor/statements`, `/vendor/statements.csv` | vendor | Statements | G4 | IC-29 |
| `GET /vendor/offramp/quote`, `POST /vendor/offramp/orders`, `GET .../{id}` | vendor | Cash out | G4 | IC-30 |
| `GET /.well-known/anypay-receipt-key`, `POST /verify` | public | Portable proof | G5 | IC-20 |
| `GET /m/{vendor}/{resource}` → 402 | public | Machine payment | G5 | F-17 |

Error envelope codes (in `common/enums/pay.ts`): `VALIDATION`, `NOT_FOUND`, `INVOICE_NOT_PAYABLE`, `QUOTE_EXPIRED`, `PRICE_UNAVAILABLE`, `ROUTE_UNAVAILABLE`, `RPC_UNAVAILABLE`, `RATE_LIMITED` (+ `retryAfter`), `INSUFFICIENT_BALANCE`, `REFUND_EXCEEDS`, `SPLIT_INVALID`.

## 5. Core Pipelines

### Scan (G1, G2)
```
owner, intent → network
  MAINNET: market.walletBalances(owner)            // CoinGecko /onchain/wallets/{a}/balances?networks=solana (1 call, per_page 100)
  DEVNET:  rpc.getParsedTokenAccountsByOwner + getBalance; prices from market.tokenPrices(mainnet mints for SOL/USDC)
→ coverable = value ≥ usdcTarget (USD terms)
→ excluded  = price null ("Can't price") | not routable ("Can't swap")
→ top 8 by value: safety = lib/safety(market.tokenInfo(mint))       // 10 min cache
→ G2: top 8: premium = routing.order(mint→USDC, ExactOut, target).inAmount × price
→ rank = lib/ranking
```

### Quote (G1)
```
re-price mint (market.tokenPrices, include 24h + reserve)
MAINNET: order = jupiter /swap/v2/order?swapMode=ExactOut&amount=target
         inBaseUnits = order.inAmount
         build = jupiter /swap/v2/build (ExactIn, amount = ceil(inBaseUnits × (1 + SLIPPAGE_BPS)), destinationTokenAccount = vendor USDC ATA, taker = owner)
         tx = v0 message: [create vendor ATA if missing] + build.instructions + 0-lamport self-transfer carrying the reference as a read-only key (Memo rejects non-signer accounts)
DEVNET:  inBaseUnits = usdcToTokenBaseUnits(target, price, decimals) (SOL) or target (USDC)
         tx = transfer (SystemProgram / spl-token) + reference key
blockhash: recent; lastValidBlockHeight stored → bounds signing window
persist QuoteSnapshot { expiresAt = now + QUOTE_TTL_MS }
return { quoteId, inBaseUnits, outUsdcMinor, premiumBps, expiresAt, transaction: base64 }
```

### Verification (G1)
```
VerificationWorker (interval 2 s, per PENDING payment, until VERIFY_WINDOW_MS):
  sig = signature ?? findReference(quote.reference, 'confirmed')
  tx  = getTransaction(sig, maxSupportedTransactionVersion: 0)
  (INV-2 is enforced at submission: `POST /pay/{id}/payments` rejects when now ≥ quote.expiresAt; the quote transaction's blockhash `lastValidBlockHeight` bounds any later landing, so the verifier needs no grace window)
  MAINNET: delta = post − pre USDC on vendor ATA                        // never validateTransfer on swaps
  DEVNET:  same BigInt delta helper on getTransaction meta: reference in account keys, meta.err null, destination SOL (lamports) or USDC (owner + mint) post − pre ≥ quote.inBaseUnits. No validateTransfer: it needs bignumber.js (not a direct dependency) and decimal amounts; one helper serves both networks (decided 5 Dec)
  payment.status = CONFIRMED | SHORT | UNMATCHED
  intent: Σ confirmed deltas vs target → PAID | PARTIAL ; first PAID writes Receipt (unique intentId → idempotent, INV-5)
  later payments on PAID intent → DUPLICATE
  G4: splits applied in the settlement tx; verifier checks each split delta (INV-9)
  G5: sign canonical receipt bytes with RECEIPT_SIGNING_KEY (ed25519)
  emit intent.status event → Redis pub/sub → SSE (G3)
```

The worker runs in-process with a Redis lock per payment (single active verifier). On Vercel, the same `VerifierService.verifyPending()` is triggered by the status endpoint and by a Vercel Schedules job as a safety net (declared under `schedules` in `vercel.json`; Cron Jobs are a legacy feature being migrated to Schedules). Long-lived intervals are not guaranteed on Functions; Vercel Daemons could host a permanent worker but are beta and production-only, so the sweep stays the safety net.

## 6. External Clients

| Client | Base (env) | Calls | Cache (Redis) | Limits |
|---|---|---|---|---|
| CoinGecko | `COINGECKO_API_BASE_URL`, `COINGECKO_API_KEY` (`x-cg-pro-api-key`) | wallet balances; onchain token price (≤ 100 mints); token info; simple price (FX) | prices 20 s; FX 30 s; token info 10 min; balances 15 s | 500 RPM; back off on 429 honouring `Retry-After`; per-checkout credit cap 12 |
| Jupiter | `JUPITER_API_BASE_URL`, `JUPITER_API_KEY` | `/swap/v2/order`, `/swap/v2/build` | order 10 s keyed by (mint, target) | backoff on 429 |
| Solana RPC (Helius) | `SOLANA_DEVNET_RPC_URL`, `SOLANA_MAINNET_RPC_URL` | balances (devnet), blockhash, findReference, getTransaction | none | retry with jitter |

Every client call: timed (Prometheus histogram `external_call_duration_seconds{service,op}`), counted by outcome, traced (OTel span), logged with request ID. Clients are the only code that knows external URLs (paths in `common/enums/external.ts`).

## 7. Security

- Keys only in env; validated at boot (`env.validation.ts`); never logged.
- Public endpoints throttled (`@nestjs/throttler`, Redis storage); `/preview/scan` tighter.
- Destination validation rejects token mints and program IDs.
- SIWS: nonce single-use, 5 min TTL, message binds domain + purpose; session = existing RS256 JWT with `sub = vendorId`, `wallet`.
- Vendor resources scoped by `vendorId` in the repo query (404 on mismatch).
- Actions CORS only on action routes.
- Receipt signing key (G5) separate from JWT keys; public half at `/.well-known/anypay-receipt-key`.

## 8. Testing (backend)

| Level | What | Tool |
|---|---|---|
| Unit | `lib/money`, `lib/safety`, `lib/ranking`, state machine transitions, receipt canonicalisation | Jest (+ property tests) |
| Service | Market/Routing clients against recorded fixtures of real responses (recorded live, never invented) | Jest |
| E2E (HTTP) | invoices, pay, status, receipts, actions with external clients stubbed at the client boundary | Supertest via `test/apitest.ts` |
| Integration | Prisma + Redis: idempotency, unique receipt, concurrent verification lock | Testcontainers |
| Invariants | INV-1…INV-12 each have at least one named test | Jest |
| Live preflight | `pnpm --filter anypay-backend preflight` (exists) | script |

## 9. Deployment

Vercel (NestJS via the Node runtime), Neon Postgres (`DATABASE_URL`), Upstash Redis (`REDIS_URL`, `rediss://` for ioredis). After any DTO change: `pnpm openapi` → frontend `pnpm contract`. A Vercel Schedules job triggers the verification sweep every minute (safety net for §5; confirm the minimum interval on the team's plan).

## Assumptions

- The starter `core/auth` email/password module stays untouched; vendors use SIWS (G3) and reuse its JWT infrastructure. Whether the email/password routes stay exposed is the owner's decision (not removed here).
- Off-ramp provider and x402 details are unverified (Phase 1 A4); `offramp/` and `machine/` are specified as interfaces.
