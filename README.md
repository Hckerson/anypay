# AnyPay — Pay With Any Solana Token (Fiat-Priced Checkout & Blinks)

Built for **Long Tail: A CoinGecko API Hackathon on Solana (Consumer Apps Track)**.

Merchants price invoices in **NGN, USD, EUR, or GBP**. Buyers connect **Phantom / Solflare** (or scan a **Solana Pay QR** / click a **Solana Blink**), automatically see every SPL token in their wallet priced live via **CoinGecko's Onchain API**, lock a 60-second quote with a volatility/liquidity risk guard, and settle directly on Solana with trustless server-side on-chain verification.

---

## Monorepo Structure

```text
anypay/
├── anypay-backend/       # NestJS 11 + Prisma 7 + Postgres + Redis + Solana Pay / Jupiter / CoinGecko API
├── anypay-frontend/      # Next.js 16 + React 19 + Tailwind v4 + Wallet Adapter + Solana Pay QR
├── anypay.code-workspace # VS Code / Antigravity workspace
└── pnpm-workspace.yaml   # pnpm monorepo workspace
```

---

## CoinGecko Analyst API Endpoints Used

All CoinGecko calls run **server-side** (`anypay-backend`) against `https://pro-api.coingecko.com/api/v3` using `x-cg-pro-api-key` with Redis TTL caching (15–30s):

1. `GET /api/v3/onchain/simple/networks/solana/token_price/{addresses}` — Batch-prices up to 100 SPL mints in a buyer's wallet in a single request (long-tail DEX coverage).
2. `GET /api/v3/simple/price` — Live multi-currency FX (`ngn`, `usd`, `eur`, `gbp`) for SOL & USDC.
3. `GET /api/v3/onchain/networks/solana/tokens/{address}` — Pool liquidity, 24h volume, 24h % change, and metadata for the Volatility & Liquidity Risk Guard.

---

## Quick Start (Local Development & Judge Testing)

```bash
# 1. Start local PostgreSQL + Redis
docker compose -f anypay-backend/compose.yaml up -d

# 2. Configure environment variables (copy .env.example -> .env in both apps; never commit real keys)
cp anypay-backend/.env.example anypay-backend/.env
cp anypay-frontend/.env.example anypay-frontend/.env.local

# 3. Install dependencies
pnpm install

# 4. Run backend & frontend
pnpm dev:backend
pnpm dev:frontend
```

---

## Team

- **Aderibigbe Emmanuel (`@Hckerson`)** — Backend, Payments, CoinGecko/Jupiter/Solana Verification
- *(Add teammates & roles here)*
