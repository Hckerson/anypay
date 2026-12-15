# AnyPay — Bill in Naira, Get Paid in Any Solana Token

Built for **Long Tail: A CoinGecko API Hackathon on Solana**, Consumer Apps track.

A merchant sets a price in **NGN, USD, EUR or GBP** and shares a link, a **Solana Pay QR** or a **Blink**. The buyer connects Phantom or Solflare and sees **which tokens in their wallet can cover the bill and whether each one is safe to sell**, priced live by the **CoinGecko API**. They pick one, lock a 60-second quote and pay with one signature. The merchant receives **USDC**, and AnyPay issues a receipt only after the **server verifies the payment on-chain**.

> Team brief and full spec: [`frontend/docs/TEAM_BRIEFING.md`](frontend/docs/TEAM_BRIEFING.md)

---

## How CoinGecko API Is Used

Every price, value and safety signal in AnyPay comes from the CoinGecko API (`https://pro-api.coingecko.com/api/v3`). All calls run **server-side** in `backend/`, cached in Redis.

| Endpoint | What it powers in AnyPay |
|---|---|
| `GET /onchain/wallets/{address}/balances?networks=solana` | The buyer's wallet scan (`POST /api/pay/[id]/scan`), the read-only **mainnet wallet preview** (`POST /api/preview/scan`) and **dust plans** (`POST /api/pay/[id]/plan`, `POST /api/preview/plan`): every SPL token with balance, USD value, 24h change and pool liquidity in one call |
| `GET /onchain/networks/solana/tokens/{address}/info` | The **safety badge** (`GET /api/tokens/[mint]/safety`): GT Score, mint and freeze authority, honeypot status, top-10 holders' share |
| `GET /onchain/simple/networks/solana/token_price/{addresses}` | Re-pricing the chosen token when the 60-second quote is locked, pricing devnet SOL at the real mainnet rate (with 24h change and liquidity for the badge), and pricing the USDC that repays AnyPay when it covers the network fee |
| `GET /simple/price?ids=usd-coin&vs_currencies=ngn,usd,eur,gbp` | Converting the merchant's fiat price into USDC (`GET /api/fx`, invoice creation) |

Safety rules, stated in the UI next to each badge: **Risky** if the mint or freeze authority is still on, it may be a honeypot, the top 10 holders own over 50%, or the GT Score is under 40; **May cost more** if pool liquidity is under $10k or the price moved over 10% in 24 hours. Tokens are ranked by whether they cover the bill, then safety, then their **routed cost** (a Jupiter exact-output quote priced at the CoinGecko spot rate), so a token that is cheap to hold but costly to sell ranks lower. Code: `backend/src/modules/pay/market/` (the only code that calls CoinGecko), `backend/src/lib/safety.ts`, `backend/src/lib/ranking.ts`.

On-chain data is attributed on every screen where it appears ("On-chain data provided by GeckoTerminal" / "Powered by CoinGecko API", linked to coingecko.com), following CoinGecko's [attribution guide](https://brand.coingecko.com/resources/attribution-guide).

## How Solana Is Used

- **Wallets:** Phantom and Solflare through the Solana wallet adapter (Wallet Standard).
- **Solana Pay:** each invoice's QR is a Solana Pay **transaction request** (`/api/solana-pay/[id]`): the wallet fetches the same quoted transaction as the web checkout, and every payment carries its own `reference` key.
- **Settlement (mainnet):** the chosen token is swapped to USDC into the merchant's account in one transaction, built from Jupiter Swap API V2 instructions, with the `reference` attached.
- **Settlement (devnet, judge mode):** a direct SOL or USDC transfer, priced with live mainnet CoinGecko data.
- **No SOL needed (sponsored fee):** a buyer with no SOL can still pay. AnyPay's relayer is the fee payer and pays any new account's rent; the buyer repays it in USDC inside the same transaction, and the relayer co-signs only the exact transaction it quoted, after a passing simulation (`sponsored: true` on `POST /api/pay/[id]/quotes`).
- **Dust pays:** up to three of the buyer's tokens pay one bill. A plan picks the fewest, safest holdings that cover it, skipping risky or unchecked tokens and tokens with no swap route; each leg is its own transaction, checked together against the wallet's balance, built to be signed in one wallet approval and verified like any other payment (`POST /api/pay/[id]/plan`, then `POST /api/pay/[id]/quotes/batch`).
- **Verification:** the backend finds the transaction by its `reference` and checks the merchant's USDC balance change on-chain before issuing a receipt. It never trusts the browser.
- **Blinks:** each invoice is also a Solana Action (`/api/actions/pay/[id]`, rules at `/actions.json`), payable from any Blink client and shown as Blink buttons on the checkout page (dial.to, the usual public Blink viewer, has been paused by its owner since early December). `GET /api/pay/[id]/links` returns the Blink and QR links. Blink and QR payments go through the same quote engine and the same server-side verifier as the web checkout.

## Try It (Judges)

Judge mode runs on **devnet** by default, so testing costs nothing and nothing is mocked:
1. Create an invoice on the home page.
2. In **"Preview with a real wallet"**, paste any mainnet Solana address to see its real tokens priced and badged by CoinGecko.
3. Pay the invoice from **Phantom or Solflare set to Solana Devnet** (a faucet link is on the page) and open the verified receipt. Use a different wallet from the invoice's receiving address. MetaMask signs Solana transactions on mainnet only, so it can't pay devnet invoices.

Live app: [anypay-frontend.vercel.app](https://anypay-frontend.vercel.app). Live API: [anypay-backend.vercel.app/api/health](https://anypay-backend.vercel.app/api/health). Live exchange rates: [/api/fx](https://anypay-backend.vercel.app/api/fx). Blink rules: [/actions.json](https://anypay-backend.vercel.app/actions.json).

Demo video (1:37): [youtu.be/xR-ir0vGebU](https://youtu.be/xR-ir0vGebU)

| Create a bill | Checkout |
|---|---|
| ![Home page: bill in naira, get paid in USDC](docs/screenshots/home.png) | ![Checkout: amount due in naira, the USDC the vendor receives, Solana Pay QR](docs/screenshots/checkout.png) |
| **Verified receipt** | **Read-only mainnet preview** |
| ![Receipt: bill paid, checked on-chain, settled in USDC](docs/screenshots/receipt.png) | ![Preview: a real mainnet wallet priced and checked by CoinGecko](docs/screenshots/preview.png) |

---

## Monorepo Structure

```text
anypay/
├── backend/              # NestJS 11 + Prisma 7 + Postgres + Redis; CoinGecko, Solana Pay, Jupiter, verification
├── frontend/             # Next.js 16 + React 19 + Tailwind v4 + Solana wallet adapter + Solana Pay QR
├── anypay.code-workspace
└── pnpm-workspace.yaml
```

## Local Setup

Requirements: Node.js, pnpm, Docker.

```bash
# 1. Start local PostgreSQL + Redis
docker compose -f backend/compose.yaml up -d

# 2. Environment variables (never commit real keys)
cp backend/.env.example backend/.env
#    backend/.env needs: COINGECKO_API_KEY, SOLANA_DEVNET_RPC_URL, SOLANA_MAINNET_RPC_URL, JUPITER_API_KEY
#    and PUBLIC_API_URL (the backend's public origin, used in Blink and Solana Pay QR links)
pnpm --filter anypay-backend keys:generate   # prints the JWT key pair for backend/.env
#    frontend/.env.local needs two lines:
#      NEXT_PUBLIC_API_URL=http://localhost:5000
#      JWT_PUBLIC_KEY=<the public key printed above>

# 3. Install
pnpm install

# 4. Run
pnpm dev:backend
pnpm dev:frontend
```

## Built During the Hackathon

All AnyPay code was written from **4 December 2026**, inside the hackathon window (1–15 December). The NestJS and Next.js scaffolding (auth, logging, OpenAPI contract tooling) is generic boilerplate. Everything AnyPay-specific is new: invoices, CoinGecko integration, quotes, safety badges, settlement, verification, receipts, Blinks, sponsored fees and dust plans.

## Team

- **Aderibigbe Emmanuel ([@Hckerson](https://github.com/Hckerson))**: team lead; the whole backend: invoices, CoinGecko data, safety badges and ranking, quotes, Jupiter settlement, on-chain verification, receipts, Blinks and Solana Pay
- **cage4d**: the whole frontend: invoice creator, checkout, wallet connect and receipt; QA, screenshots and demo video
