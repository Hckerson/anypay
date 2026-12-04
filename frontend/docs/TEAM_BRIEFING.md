# AnyPay — Master Team Brief & Production Technical Spec (Long Tail Hackathon)

*CoinGecko × Solana Hackathon (Track #1: Consumer Apps) — Single source of truth for the `Hckerson/anypay` monorepo.*

---

## 1. Competition Snapshot & Links

- **Event:** **Long Tail: A CoinGecko API Hackathon on Solana** (Superteam Earn)
- **Hackathon Hub:** https://superteam.fun/earn/hackathon/long-tail
- **Target Track (#1 — Consumer Apps):** https://superteam.fun/earn/listing/long-tail-consumer-apps-with-coingecko-data
- **Prizes (Per Track):** 1st **$3,000 USDC** + 1-yr CoinGecko Lite ($5,988) · 2nd **$2,000 USDC** + Lite · 3rd **$1,250 USDC** + Lite · 4th–5th: 1-yr Analyst ($1,548)
- **Deadlines:** Internal ship target **Dec 10–11, 2026** · Hard submission deadline **Dec 15, 2026** · Winners announced **Dec 22, 2026**

### Official 5-Pillar Judging Rubric
1. **Usefulness:** *"Would someone realistically use it next week?"* Everyday utility, zero crypto jargon.
2. **CoinGecko Data at Work:** Leverage **long-tail onchain coverage** (millions of SPL tokens, DEX pools, liquidity/security) behind a simple UX. **Instant DQ traps:** leaked API keys in git OR mocked/fabricated core data.
3. **Execution:** Works end-to-end; judges must be able to run and test directly from the root `README.md`.
4. **Solana Integration:** Meaningful use of wallets, native payments, **Solana Pay Transaction Requests**, or **Solana Actions / Blinks**.
5. **Design & Demo:** Clean UX + crisp **≤3-min demo video**.

---

## 2. Team & Payout Rules

- **One Submission Only:** Only the Team Lead (`@Hckerson`) submits on Superteam Earn. Every teammate is credited in `README.md`, git commits, submission notes, and the demo video.
- **Single-Wallet Payout:** Superteam Earn sends the full USDC prize as one lump sum to the Team Lead's Solana wallet (no auto-split). Agree on the USDC split and API-plan holder in writing upfront.
- **Zero Rust / Anchor Required:** 100% TypeScript monorepo.

---

## 3. Product Spec — **AnyPay** *(Fiat-Priced "Pay with Any Token" Checkout & Blinks)*

Directly builds CoinGecko's featured prompt (*"Pay with any token"*):
1. **Merchant Invoice Creator (`/`):** Merchant enters amount in **NGN, USD, EUR, or GBP** + destination Solana wallet + memo → backend creates an idempotent `PaymentIntent` with a unique Solana `reference` public key and outputs a checkout link (`/pay/[id]`), scannable **Solana Pay QR**, and **Solana Blink** URL (`/api/actions/pay/[id]`).
2. **Wallet Token Auto-Scanner (`/pay/[id]`):** Buyer connects **Phantom / Solflare** → app fetches every SPL token balance in their wallet (`getParsedTokenAccountsByOwner`) → backend batch-prices **all of them in ONE CoinGecko Onchain API call** (up to 100 mints) → UI displays plain-English payment options including long-tail SPL tokens.
3. **60-Second Locked Quote + Risk Guard:** Selecting a token locks exact integer base units (`BigInt`) for **60 seconds** with a live countdown and a **Volatility & Liquidity Risk Badge** (warns if 24h move >10% or thin pool liquidity). Expired quotes block signing until refreshed.
4. **Dual Mode Settlement:**
   - **Mainnet Mode:** Jupiter **`ExactOut`** swap (`https://api.jup.ag/swap/v1/quote` + `/swap-instructions`, targeting merchant's USDC ATA) so the merchant receives the exact invoiced USDC amount.
   - **Devnet Judge Mode (Default):** Real live CoinGecko Mainnet FX/prices + real on-chain Solana Devnet SOL/USDC transfer + 1-click Devnet faucet helper link ($0 cost for judges, zero mocked prices).
5. **Trustless On-Chain Verification → Receipt (`/receipt/[id]`):** Server verifies directly on Solana RPC via `findReference` + `postTokenBalances` (Mainnet Jupiter) or `validateTransfer` (Devnet direct transfer) — never trusts a browser callback — and renders a permanent receipt with a clickable **Solscan** link.

---

## 4. Verified APIs & Environment Variables *(NEVER Commit `.env`)*

All external keys stay server-side in `backend/.env` (see `backend/.env.example`):
- **CoinGecko Analyst (Pro API):** `https://pro-api.coingecko.com/api/v3` (`x-cg-pro-api-key`, 500 RPM / 500k credits, Redis 15–30s TTL cache)
  1. `GET /api/v3/onchain/simple/networks/solana/token_price/{addresses}` (batch up to 100 SPL mints)
  2. `GET /api/v3/simple/price?ids=usd-coin,solana&vs_currencies=usd,ngn,eur,gbp` (live fiat FX)
  3. `GET /api/v3/onchain/networks/solana/tokens/{address}` (liquidity, 24h volume, 24h % change, metadata)
- **Helius Solana RPC:** `SOLANA_DEVNET_RPC_URL` + `SOLANA_MAINNET_RPC_URL` (never rely on rate-limited public RPC during judging)
- **Jupiter Swap API v1:** `https://api.jup.ag` (`x-api-key`, `swapMode=ExactOut`)

---

## 5. Monorepo Stack & Architecture (`backend/` + `frontend/`)

- **Monorepo:** `pnpm` workspace (`pnpm-workspace.yaml`) + `anypay.code-workspace`
- **Backend (`backend/` — NestJS 11 + Prisma 7 + Postgres 16 + Redis 6):**
  - OpenAPI contract emission (`pnpm openapi:check`)
  - Pinned Solana v1 stack: `@solana/web3.js@1`, `@solana/spl-token`, `@solana/pay@^0.2`, `@solana/actions`
  - Observability & testing: `nestjs-pino`, OpenTelemetry, Prometheus, Jest 30 + Supertest + Testcontainers (Postgres + Redis)
- **Frontend (`frontend/` — Next.js 16 + React 19 + Tailwind v4):**
  - Auto-generated typed Zod contracts from `backend/openapi.json` (`pnpm contract` / `pnpm contract:check`)
  - UI libs already included: `@base-ui/react`, `@tanstack/react-query`, `country-flag-icons` (NGN/USD/EUR/GBP), `recharts` (24h sparklines), `@tabler/icons-react`, `motion`, Vitest 5
  - Wallet & QR: `@solana/web3.js@1`, `@solana/wallet-adapter-base`, `@solana/wallet-adapter-react`, `@solana/wallet-adapter-react-ui`, `qrcode.react` (Phantom & Solflare auto-detected via Wallet Standard — no `@solana/wallet-adapter-wallets` bloat)

### Critical Engineering Rules
1. **Pin `@solana/web3.js@1`:** Do not upgrade to v3.x (breaks wallet-adapter & `@solana/pay@0.2`).
2. **Never use `validateTransfer` on Jupiter swaps:** Verify via `findReference` + `postTokenBalances - preTokenBalances >= expectedUsdcMinorUnits` on the merchant's USDC ATA.
3. **Integer math only:** Use `BigInt` / integer minor units for all fiat & token calculations (never raw floats).
4. **Always sync contracts:** Run `pnpm openapi` in `backend` and `pnpm contract` in `frontend` after API changes.

---

## 6. Role Split & 5-Day Ship Plan

- **Backend / Payments / Verification (Emmanuel):** Prisma schema (`PaymentIntent`, `QuoteSnapshot`, `Receipt`), CoinGecko service + Redis TTL cache, `BigInt` quote engine + risk guard, Jupiter `ExactOut` + `reference` injection, on-chain verifier, Solana Pay + Actions/Blinks routes, Jest tests, `openapi.json`.
- **Frontend / Wallet UX / Demo (Teammate(s)):** Contract sync (`pnpm contract`), merchant creator & receipts ledger, `/pay/[id]` buyer checkout (wallet SPL auto-scanner, 60s countdown, risk badge, QR, Devnet/Mainnet toggle), `/receipt/[id]` + Solscan link, Vercel deployment, README polish, and **≤3-min demo video**.

### Pre-Submission Checklist
- [ ] USDC split & API-plan holder agreed in writing
- [ ] Live Vercel + backend URLs tested end-to-end on **Devnet** from a fresh browser
- [ ] Zero API keys or `.env` files in git history
- [ ] Zero mocked prices or fake data
- [ ] All teammates credited in `README.md`, commits, submission notes, and demo video
- [ ] Demo video ≤3 min + `README.md` lists every CoinGecko endpoint used
- [ ] Team Lead's Solana wallet connected at `superteam.fun/earn/t/Hckerson/edit`
- [ ] Submitted **once** before **Dec 15, 2026**
