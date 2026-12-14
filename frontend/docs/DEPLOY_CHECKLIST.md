# Deploy checklist: relayer, dust plans, sponsored payments

Everything the backend needs on Vercel before this branch goes live. Each row was checked against the code on 2026-12-09. Env vars are validated at boot by `backend/src/common/config/env.validation.ts`, so a malformed value stops the deploy instead of failing later.

| Item | Where | Value / default | Required | Done? |
|---|---|---|---|---|
| `RELAYER_SECRET_KEY_DEVNET` | Vercel env (sensitive) | none; base58 or 64-byte JSON array; boot fails if malformed | yes, for devnet sponsoring | ☑ (Production, 10 Dec) |
| `RELAYER_SECRET_KEY_MAINNET` | Vercel env (sensitive) | none; same format | only when mainnet sponsoring goes on | ☐ |
| `SPONSOR_ENABLED` | Vercel env | `false` | `true` to sponsor | ☑ `true` on Production (10 Dec) |
| `REDIS_URL` | Vercel env | none | **yes** when `NODE_ENV=production` and `SPONSOR_ENABLED=true` (boot fails without it) | ☑ Upstash integration (all environments) |
| `SPONSOR_CAP_PER_HOUR` | Vercel env | `10` sponsored transactions per wallet per hour | no | ☐ |
| `SPONSOR_BUDGET_LAMPORTS_PER_HOUR` | Vercel env | `250000000` (0.25 SOL) per network per hour, all wallets | no | ☐ |
| `RELAYER_MIN_LAMPORTS` | Vercel env | `50000000` (0.05 SOL); sponsoring stops below it | no | ☐ |
| `LIVE_ENABLED` | Vercel env | `false`; mainnet quotes refused until `true` | `true` only at mainnet launch | ☐ |
| `SOLANA_MAINNET_RPC_URL` | Vercel env (sensitive) | none | yes for mainnet quotes, plans, verification | ☐ |
| `JUPITER_API_KEY` | Vercel env (sensitive) | none | yes for any swap or plan | ☐ |
| `COINGECKO_API_KEY` | Vercel env (sensitive) | none | yes in production (boot fails without it) | ☐ |
| Migration `20261208120000_quote_message_hash` | `backend/prisma/migrations/` | adds `QuoteSnapshot.messageHash` and `relayerAllowanceLamports` (nullable, additive) | yes, before the new code serves traffic | ☑ |
| Apply the migration | Neon, from `backend/` | `pnpm prisma migrate deploy` | yes | ☑ (20261210120000_quote_symbol also applied, 10 Dec) |
| Devnet relayer `EboYRZ…apEZo` | devnet | 0.9992 SOL, USDC account exists (read 2026-12-09) | funded ✓ | ☑ |
| Mainnet relayer `7RnC7j…KcqHU7Z` | mainnet | unfunded on purpose while `LIVE_ENABLED=false` | before mainnet sponsoring: SOL above the floor **and** a USDC account (reimbursements land there) | ☐ |
| Plan endpoints' duration | `POST /api/pay/{id}/plan`, `POST /api/preview/plan` | 2–7 s measured; no `maxDuration` set, so Vercel's 300 s default applies | fits; nothing to set | ☑ |
| Verify sweep schedule | `backend/vercel.json` `schedules.verify-sweep` | every 15 min, `/api/internal/verify-sweep` | already present; `CRON_SECRET` set on the backend (production + preview) since 7 Dec | ☑ |

## What fails closed, and what the user sees

| Missing or down | Result | User sees |
|---|---|---|
| Relayer key, `SPONSOR_ENABLED=false`, relayer under the floor, relayer has no USDC account, Redis down, or the hourly budget spent | `SPONSOR_UNAVAILABLE` (503) at quote or co-sign | "Network fee cover isn't available right now. Add a little SOL or try again later." |
| Wallet over its hourly cap, or 3 failed sponsored payments this hour | `RATE_LIMITED` (429, with Retry-After) | "Too many requests. Try again shortly" |
| Relayer would lose more SOL than the quote priced (e.g. an account closed since the quote) | `QUOTE_EXPIRED` (410), nothing signed | "Your quote expired. Get a new quote to continue" |
| `SOLANA_MAINNET_RPC_URL` unset or the RPC down | `RPC_UNAVAILABLE` (503) | "The Solana network is not responding. Try again shortly" |
| `JUPITER_API_KEY` unset or Jupiter down | `ROUTING_UNAVAILABLE`; in a plan it shows on the leg, not as a failed request | "The swap service is not responding. Try again shortly" |
| `LIVE_ENABLED=false` | mainnet quotes refused with `INVOICE_NOT_PAYABLE`; read-only plans still run | the invoice can't be paid on mainnet yet |
| `CRON_SECRET` unset | the 15-minute verify sweep is refused (401) | nothing directly; payments nobody re-checks stay PENDING until a status poll verifies them |

Notes:
- The mainnet relayer's state was checked by a mainnet simulation with it as fee payer, which returned `InvalidAccountForFee` (unfunded). The public mainnet RPC was unreachable for a direct balance read, so confirm it in an explorer before launch.
- Relayer keys: load them into Vercel yourself; they are never read or committed by the team.
