# AnyPay — Bill in Naira, Get Paid in Any Solana Token

Built for **Long Tail: A CoinGecko API Hackathon on Solana**, Consumer Apps track.

A merchant sets a price in **NGN, USD, EUR or GBP** and shares a link, a **Solana Pay QR** or a **Blink**. The buyer connects Phantom or Solflare and sees **which tokens in their wallet can cover the bill and whether each one is safe to sell**, priced live by the **CoinGecko API**. They pick one, lock a 60-second quote and pay with one signature. The merchant receives **USDC**, and AnyPay issues a receipt only after the **server verifies the payment on-chain**.

> Team brief and full spec: [`frontend/docs/TEAM_BRIEFING.md`](frontend/docs/TEAM_BRIEFING.md)

---

## How CoinGecko API Is Used

Every price, value and safety signal in AnyPay comes from the CoinGecko API (`https://pro-api.coingecko.com/api/v3`). All calls run **server-side** in `backend/`, cached in Redis.

| Endpoint | What it powers in AnyPay |
|---|---|
| `GET /onchain/wallets/{address}/balances?networks=solana` | The buyer's wallet scan and the read-only **mainnet wallet preview**: every SPL token with balance, USD value, 24h change and pool liquidity in one call |
| `GET /onchain/networks/solana/tokens/{address}/info` | The **safety badge**: GT Score, mint and freeze authority, honeypot status, top-10 holders' share |
| `GET /onchain/simple/networks/solana/token_price/{addresses}` | Re-pricing the chosen token when the 60-second quote is locked |
| `GET /simple/price?ids=usd-coin,solana&vs_currencies=usd,ngn,eur,gbp` | Converting the merchant's fiat price into USDC |

On-chain data is attributed on every screen where it appears ("On-chain data provided by GeckoTerminal" / "Powered by CoinGecko API", linked to coingecko.com), following CoinGecko's [attribution guide](https://brand.coingecko.com/resources/attribution-guide).

## How Solana Is Used

- **Wallets:** Phantom and Solflare through the Solana wallet adapter (Wallet Standard).
- **Solana Pay:** every invoice gets a unique `reference` key and a scannable QR.
- **Settlement (mainnet):** the chosen token is swapped to USDC into the merchant's account in one transaction, built from Jupiter Swap API V2 instructions, with the `reference` attached.
- **Settlement (devnet, judge mode):** a direct SOL or USDC transfer, priced with live mainnet CoinGecko data.
- **Verification:** the backend finds the transaction by its `reference` and checks the merchant's USDC balance change on-chain before issuing a receipt. It never trusts the browser.
- **Blinks:** each invoice is also a Solana Action (`/api/actions/pay/[id]`), payable from a link on [dial.to](https://dial.to).

## Try It (Judges)

Judge mode runs on **devnet** by default, so testing costs nothing and nothing is mocked:
1. Create an invoice on the home page.
2. In **"Preview with a real wallet"**, paste any mainnet Solana address to see its real tokens priced and badged by CoinGecko.
3. Pay the invoice from a devnet wallet (a faucet link is on the page) and open the verified receipt.

*Live URL, demo video and screenshots are added before submission.*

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

All AnyPay code was written from **4 December 2026**, inside the hackathon window (1–15 December). The NestJS and Next.js scaffolding (auth, logging, OpenAPI contract tooling) is generic boilerplate. Everything AnyPay-specific is new: invoices, CoinGecko integration, quotes, safety badges, settlement, verification, receipts and Blinks.

## Team

- **Aderibigbe Emmanuel ([@Hckerson](https://github.com/Hckerson))**: team lead; payments backend: invoices, quotes, Jupiter settlement, on-chain verification and receipts
- **praiz**: frontend and buyer experience: invoice creator, checkout, receipt, wallet connect
- **cage4d**: CoinGecko data, safety badges and ranking, Blinks and Solana Pay, QA and demo video
