# Pay with what's actually in your wallet: plan

*Refined 8 Dec 2026. Status: approved to start. Owner: Emmanuel (backend, three workers), cage4d (two UI panels).*

**Pitch:** "Pay with what's actually in your wallet: any mix of tokens, even with no SOL."

| Feature | Role | Real problem it solves |
|---|---|---|
| **A. Zero SOL** (headline) | Ship first | A buyer holding USDC or tokens but no SOL can't move anything, because every transaction costs SOL. Today our own scan tells them "Needs a little SOL for network fees". This removes that wall |
| **B. Your dust pays the bill** (demo moment) | Ship second | No single token covers the bill, but several together do. A checkout can combine them with one approval |

Context: a near-identical entry exists in the same track ([Prie2st/settle](https://github.com/Prie2st/settle)). Settle uses one token per payment and the buyer pays the fees. Both features are what separate us.

---

## How zero SOL works

1. **Fee payer ≠ token owner.** Solana lets another account pay the fee. AnyPay's **relayer** wallet is the fee payer, and the buyer signs only as the owner of their tokens.
2. **We're repaid in the same transaction.** The buyer pays the bill plus a small reimbursement in USDC (fee + any new-account rent, priced at CoinGecko's SOL rate, plus a margin). It goes to the relayer's USDC account inside the same transaction, so it all succeeds or all fails.
3. **We only co-sign what we built.** At quote time we store a hash of the transaction message. At submit time the server checks that the buyer-signed message hashes to the same value, simulates it, and only then adds the relayer's signature and broadcasts.
4. **Abuse limits.** A per-wallet cap on sponsored transactions per hour; refuse to sponsor when the relayer's balance is below a floor; a failed simulation means no co-sign (failed on-chain transactions still cost the fee).

**Devnet (judge mode) works too:** a judge with **only devnet USDC and zero SOL** can pay: USDC transfer to the vendor + USDC reimbursement to the relayer, with the relayer as fee payer and creating the vendor's account if needed. Devnet USDC comes from Circle's faucet (to verify in Phase 0).

**Mainnet swap path:** create the buyer's USDC account if it's missing (relayer pays) → Jupiter swap into the buyer's USDC account → transfer the bill to the vendor and the reimbursement to the relayer → close the buyer's USDC account if we created it (the rent goes back to the relayer). Size against Solana's 1,232-byte limit is checked in Phase 0.

**Changes this forces on what exists:**
- Submit currently requires the fee payer to be the quote's owner. Sponsored transactions instead check that the **owner's signature** is present and valid, and that the fee payer is the relayer.
- Quotes need a `messageHash` (new nullable column on `QuoteSnapshot` → one migration, applied to Neon with `prisma migrate deploy`).
- The scan's `NEEDS_SOL_FOR_FEES` tokens become payable, flagged "Network fee covered by AnyPay".
- Blinks and Solana Pay: the wallet broadcasts itself, so we'd have to pre-sign as fee payer before handing the transaction over. **Out of scope this week**; those flows stay buyer-pays-fees.

**New config:** `RELAYER_SECRET_KEY_DEVNET`, `RELAYER_SECRET_KEY_MAINNET` (Vercel, sensitive; never in git), `SPONSOR_ENABLED`, a sponsor cap per wallet, a relayer balance floor, and a reimbursement margin in basis points.

---

## Phase 0: feasibility tests (Tue 8, read-only, nothing merged)

| # | Question | Pass means |
|---|---|---|
| Z1 | Devnet: relayer pays the fee for a buyer holding only USDC and **0 SOL**; transfer + reimbursement + vendor account creation lands | Lands on devnet; buyer SOL stays 0 |
| Z2 | Mainnet: the sponsored swap transaction (create account + swap + 2 transfers + close) fits 1,232 bytes and simulates | Fits and simulates for 3 real tokens |
| Z3 | Can a judge get devnet USDC without SOL (Circle's faucet)? | Yes, so judge mode works end to end |
| D1 | Dust: 2–3 swaps in **one** transaction? | Fits and simulates → atomic mode |
| D2 | Dust: several separate swap transactions simulate correctly from one wallet? | All pass → fallback mode |
| D3 | Dust: time for a 4-token plan | Under ~6 s, else cap at 3 |

**Gate, Wed morning:** Z1 fails → drop zero SOL. Z2 fails → zero SOL ships devnet + USDC-only on mainnet. D2 fails → drop dust.

## Phase 1: zero SOL (Wed 9)

| # | Piece | Owner | Done when |
|---|---|---|---|
| A1 | **Relayer**: load the devnet and mainnet keys, balance-floor check, per-wallet cap (Redis, fail closed), co-sign service (verify hash → simulate → sign → broadcast) | Worker two | Specs: wrong hash refused; failed simulation not co-signed; cap and floor enforced |
| A2 | **Sponsored builders**: devnet USDC transfer and mainnet swap variants with the relayer as fee payer and the USDC reimbursement; `messageHash` stored on the quote (migration) | Worker three | A devnet transaction lands from a 0-SOL wallet; the mainnet one simulates |
| A3 | **Submit path**: sponsored transactions check the owner's signature and the relayer as fee payer, then go through A1's co-sign. Pay-your-own-fee transactions are unchanged | Worker three | Specs for both modes; existing payment specs still pass |
| A4 | **Funding and scan**: sponsored mode needs no SOL from the buyer, only the bill + reimbursement in tokens; `NEEDS_SOL_FOR_FEES` becomes payable with "fee covered" | Worker one | Boundary specs in `lib/funding.spec.ts`; scan spec: a 0-SOL wallet's tokens are payable |

## Phase 2: dust pays the bill (Thu 10)

| # | Piece | Owner | Done when |
|---|---|---|---|
| B1 | **Mix-picker** `lib/mix.ts`: the smallest, safest set of holdings covering the bill (max 4), the USDC target split across them, sponsored or not | Worker one | Specs: one enough; three needed; short; risky skipped |
| B2 | **Plan + simulation**: `POST /api/preview/plan` (any address + ₦ amount, read-only) and `POST /api/pay/{id}/plan`; build and simulate each leg | Worker two | Plan + ✅/❌ per leg for 3 real whale wallets |
| B3 | **Batch quote**: `POST /api/pay/{id}/quotes/batch`, one quote per leg, through the existing payments path (sponsored legs included) | Worker three | Invoice PAID from 3 payments; partial run ends PARTIAL |
| B4 | **Atomic mode**, only if D1 passed | Worker three | Simulates, under the size limit |

## Phase 3: prove and film (Fri 11, buffer to Mon 14)

- Final checks: full jest, lint, type-check → regenerate the API spec → frontend contract.
- Live on production: a devnet payment from a **0-SOL** wallet; dust plans for 5 real mainnet wallets.
- cage4d: "Network fee covered by AnyPay" on the checkout, and the dust plan panel in "Preview with a real wallet".
- Video: the zero-SOL payment, then the dust moment.
- Optional: one real mainnet payment of about $1. This needs LIVE_ENABLED on for the recording, then off; Emmanuel decides.

**Cuts if time runs out, in order:** B4 → B3 → the mainnet sponsored swap (keep devnet + USDC zero SOL) → B2 down to the preview only. Zero SOL on devnet plus the dust preview still tell the whole story.

## Risks

- **Relayer key:** a hot key holding SOL. Keep the balance small, store the key only in Vercel, and refuse to sponsor below the floor.
- **Abuse:** per-wallet cap + simulate-before-sign + the hash check.
- **Price drift:** the reimbursement is priced at quote time; the margin covers SOL moving within 60 s.
- **Jupiter rate limits** in dust plans: cap the tokens and cache quotes.
- **cage4d's load:** base pages first; the two panels come after.
- **Schedule:** the internal Fri 11 target may slip to the weekend; the hard deadline is 15 Dec, 23:59 UTC.

---

## Worker briefs (ready to paste)

**All workers.** AnyPay backend, `/Users/mac/Downloads/Personal/js/projects/web/anypay/backend`, branch `hckerson/development`. Plan: `frontend/docs/DUST_PAYS_PLAN.md`. House rules: `backend/.claude/CLAUDE.md` (≤200 lines per source file, relative imports, constants in enums, no stubs, specs beside code). Heavy checks one at a time, following the global CLAUDE.md. Don't commit; report to the coordinator. Phase 0 is read-only and builds nothing that's merged.

**Worker one.** Phase 0: D3 (time a 4-token plan using the existing scan and the cost endpoints, against 3 real mainnet wallets; read-only). Phase 1: A4. Phase 2: B1. You own `lib/funding.ts`, `lib/mix.ts`, `scan/**`, the funding services.

**Worker two.** Phase 0: Z3 (confirm a devnet USDC faucet that needs no SOL, and record the exact steps) and D2 (simulate several separate swap transactions for one real wallet; read-only). Phase 1: A1. Phase 2: B2. You own `settlement/relayer*`, the co-sign service, `common/cache`, the plan service.

**Worker three.** Phase 0: Z1 (devnet sponsored USDC transfer from a 0-SOL wallet, using the funded test wallet `~/.anypay-e2e/buyer.json` as the relayer and a fresh 0-SOL buyer that's sent devnet USDC), Z2 and D1 (build and simulate on mainnet; no funds move). Phase 1: A2, A3. Phase 2: B3, B4. You own the builders, `payments.service`, `signed-transaction.ts`, the batch quote, the migration.
