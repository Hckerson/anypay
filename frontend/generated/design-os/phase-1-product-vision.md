# Phase 1 — Product Vision

AnyPay Design OS · Version 1.0 · Generated 2026-12-12 · Seed: [`design-os/MASTER_PROMPT_COMPLETE.md`](../../design-os/MASTER_PROMPT_COMPLETE.md)

Next: [Phase 2 — Experience Maps](phase-2-experience-maps.md) · Index: [DESIGN-OS-COMPLETE.md](DESIGN-OS-COMPLETE.md)

This document is the single source of truth for what AnyPay is, who it serves and the rules it never breaks. Every later phase cites it by section ID (for example `V-BR3`). It defines what the product does; how anything looks is decided when each page is built, with the owner.

---

## Table of contents

1. Business vision
2. Product purpose
3. Business goals
4. Value proposition
5. Competitive positioning
6. Primary personas
7. Secondary personas
8. Jobs To Be Done
9. Business rules
10. Success metrics
11. KPIs
12. North Star metric
13. Governance
14. Platform constraints
15. Product principles
16. Implementation philosophy
17. Non-goals
18. Future scalability considerations
19. Assumptions

---

## 1. Business vision

A small merchant anywhere should be able to price a bill in their own currency and get paid in a stable dollar, while the buyer pays with whatever token happens to sit in their wallet. Crypto payments today make the merchant pick a token and make the buyer swap first; AnyPay removes both steps.

The demo story that anchors every decision (`docs/TEAM_BRIEFING.md` §0, §12): a merchant in Lagos types ₦25,000, shares a link, and a buyer pays it with BONK in one signature. The merchant receives USDC, and the receipt is verified on-chain by the server.

**Why it matters for this submission.** AnyPay is entered in the Long Tail hackathon's Consumer Apps track. Judges score usefulness, CoinGecko data at work, execution, Solana integration, and design and demo. The track's test is "could someone new to crypto use it without help?" (`TEAM_BRIEFING.md` §1).

## 2. Product purpose

AnyPay turns a fiat-priced invoice into a payable checkout that accepts any priced Solana token and settles in USDC, with proof.

It does four things the reference wallet recipe does not, and the product leads with them (`TEAM_BRIEFING.md` §0):

| ID | Capability | Backend source |
| --- | --- | --- |
| V-P1 | Fiat-priced invoices (NGN, USD, EUR, GBP) with a locked quote | `POST /api/invoices`, `POST /api/pay/{id}/quotes` |
| V-P2 | Pay with any token, settle in USDC, in one signature | `POST /api/pay/{id}/quotes`, `POST /api/pay/{id}/payments` |
| V-P3 | Server-side on-chain verification and a permanent receipt | `GET /api/pay/{id}/status`, `GET /api/receipts/{id}` |
| V-P4 | A Blink and a Solana Pay request so the invoice can be paid from a post, a chat or a wallet scan | `GET /api/pay/{id}/links`, `/api/actions/pay/{id}`, `/api/solana-pay/{id}` |

Supporting capabilities: the wallet scan with plain-words safety results, the dust plan (up to three tokens pay one bill), network fee cover (the buyer with no SOL can still pay), and the read-only mainnet wallet preview.

## 3. Business goals

| ID | Goal | Measured by |
| --- | --- | --- |
| V-G1 | Place in the top three of the Consumer Apps track | Result on 22 Dec 2026 |
| V-G2 | A judge completes the Definition of Done from the README alone, on the live URL (`TEAM_BRIEFING.md` §12) | Fresh-browser run passes end to end |
| V-G3 | CoinGecko data visibly drives every money decision | Attribution present wherever a price, FX rate, wallet value or safety result appears |
| V-G4 | Someone new to crypto pays without help | Unassisted first-time payment in a hallway test |
| V-G5 | No mocked data anywhere, including the demo | Every displayed price traces to a live backend response |

## 4. Value proposition

- **Merchant:** "Price it in naira, get paid in dollars, share one link." No account, no token choice, no exchange step.
- **Buyer:** "Pay with what you already hold." The checkout shows only tokens that can cover the bill, says in plain words whether each one is safe to sell, and locks the price before the buyer signs.
- **Evaluator:** "See the long tail working on a real wallet without spending anything." The preview prices and checks a real mainnet wallet, read-only.

## 5. Competitive positioning

Benchmarks are used for features and flows only, never for look or feel.

| Reference | What it does well | Where AnyPay differs |
| --- | --- | --- |
| Solana Pay merchant checkouts | Reference-tagged transfer requests, QR payment | Fixed token; AnyPay accepts any priced token and swaps to USDC in the same transaction |
| Stripe Payment Links | One shareable link per bill, hosted checkout, receipt | Card rails; AnyPay settles on-chain and verifies on the server |
| Helio | Crypto payment links and checkout | Token-denominated pricing; AnyPay prices in fiat and locks a quote |
| Builder Kit "Wallet interface" recipe | Prices a wallet and shows safety badges | AnyPay must not be this recipe reskinned (`TEAM_BRIEFING.md` §2). The scan is a supporting step inside a payment flow, never the headline |

**Position:** the only flow in the category that goes invoice in fiat → any token → USDC settlement → server-verified receipt, with every price sourced from CoinGecko.

## 6. Primary personas

### Merchant (`V-R1`)

- **Who:** a small seller (a Lagos tailor, a freelance designer) who prices in local currency.
- **Account:** none. `POST /api/invoices` is public and invoices are not owned by a user.
- **Wants:** to request an exact amount in their currency and be sure the money arrived.
- **Fears:** receiving a volatile token; being underpaid; a link that looks untrustworthy to their customer.
- **Crypto familiarity:** low to moderate. Knows their wallet address; does not know what a swap route is.
- **Networks:** devnet always; mainnet only when the backend reports live payments open (`GET /api/health` → `liveEnabled`).

### Buyer (`V-R2`)

- **Who:** the merchant's customer, holding a Solana wallet (Phantom or Solflare) with assorted tokens.
- **Account:** none.
- **Wants:** to pay the exact bill quickly with a token they don't mind spending, and to know it worked.
- **Fears:** paying too much, losing money to a bad token, signing something they don't understand, paying twice.
- **Crypto familiarity:** ranges from first-time to fluent. The product is designed for first-time.

## 7. Secondary personas

### Evaluator (`V-R3`)

- **Who:** a hackathon judge or curious visitor whose devnet wallet holds only test SOL and USDC, so the long-tail data would otherwise be invisible (`TEAM_BRIEFING.md` §5, Judge mode).
- **Wants:** to see real CoinGecko pricing and safety results on a real mainnet wallet, then pay a devnet bill for free.
- **Access:** public, read-only on mainnet. Nothing is signed in the preview.

### Account holder (`V-R4`, `UserRole.USER`)

- **Who:** anyone who registers.
- **Wants:** to sign in and keep their profile current.
- **Access:** bearer token. Profile is their own only (`PATCH /api/users/{id}` rejects other users with `OWN_PROFILE_ONLY`).
- **Note:** accounts do not own invoices today. Linking invoices to an account is a **No endpoint** need (see §19).

### Admin (`V-R5`, `UserRole.ADMIN`, internal)

- **Who:** the team lead or an operator.
- **Wants:** to see and manage users and read sign-up numbers.
- **Access:** bearer token with `UserRole.ADMIN`. Can change role and status; cannot delete their own account (`CANNOT_REMOVE_SELF`).

## 8. Jobs To Be Done

| ID | Persona | When I… | I want to… | So I can… |
| --- | --- | --- | --- | --- |
| J1 | Merchant | finish a job and need paying | request an exact amount in my currency | get paid without explaining crypto to my customer |
| J2 | Merchant | have created a bill | share it the way my customer prefers (link, QR, post) | let them pay from wherever they are |
| J3 | Merchant | have shared a bill | know when it is paid, and by how much | release the goods with confidence |
| J4 | Buyer | open a bill | see which of my tokens can pay it and whether each is safe | choose without research |
| J5 | Buyer | have chosen a token | know the exact amount I'll spend before I sign | never be surprised by the price |
| J6 | Buyer | hold only small balances | combine a few tokens to cover the bill | pay without topping up |
| J7 | Buyer | hold no SOL for fees | still pay | not be blocked by a fee I don't understand |
| J8 | Buyer | have signed | know it worked and have proof | stop worrying and show the merchant |
| J9 | Evaluator | am judging the app | see it price a real wallet's long tail | judge the CoinGecko integration fairly |
| J10 | Account holder | have an account | sign in and keep my details current | be recognised by the app |
| J11 | Admin | run the service | see who signed up and manage accounts | keep the user base healthy |

## 9. Business rules

Every rule below is enforced by the backend; the frontend reflects it and never re-implements it.

| ID | Rule | Source |
| --- | --- | --- |
| V-BR1 | Only the backend computes prices, rankings, safety levels and payment status. The frontend never re-prices, re-ranks or decides "paid". Server order is the default everywhere; on P04 the user may re-sort the holdings table by column, and the checkout (P02) token list is still never re-sorted or filtered (owner rows 84, 91). | `TEAM_BRIEFING.md` §4 |
| V-BR2 | Money travels as integer minor units (strings of `BigInt`). Fiat has 2 decimals for all four currencies; USDC has 6. Formatting is display-only. | `enums/money.ts` |
| V-BR3 | An invoice amount must sit within its currency's limits, read live from `GET /api/invoices/limits` or `GET /api/fx`, never from constants. | `INVOICE_MIN_MINOR`, `INVOICE_MAX_MINOR` |
| V-BR4 | An invoice note is optional and at most 140 characters. | `INVOICE_NOTE_MAX_LENGTH` |
| V-BR5 | A quote is locked for `DEFAULT_QUOTE_TTL_MS` (60 s). A payment against an expired quote is rejected with `QUOTE_EXPIRED` (HTTP 410). | `enums/pay.ts` |
| V-BR6 | A quote is built for one buyer wallet (`owner`); that wallet is the only accepted payer. | `QuoteSnapshot.owner` |
| V-BR7 | Only `OPEN` and `PARTIAL` invoices are payable. Any other status yields `INVOICE_NOT_PAYABLE`. | `PAYABLE_INTENT_STATUSES` |
| V-BR8 | Underpayment marks the invoice `PARTIAL` and shows the shortfall; no paid receipt is issued. | `TEAM_BRIEFING.md` §8 |
| V-BR9 | Overpayment from the slippage buffer marks `PAID` and shows the overpay on the receipt. | `Receipt.overpayMinor` |
| V-BR10 | Repeated invoice creates, quote submissions and payments are idempotent: the original is returned and nothing is double-counted. A second real payment is recorded as `DUPLICATE`. | `IDEMPOTENCY_KEY_HEADER`, `PaymentStatus.DUPLICATE` |
| V-BR11 | Wrong token or wrong recipient fails verification and marks `UNMATCHED`; never paid. | `TEAM_BRIEFING.md` §8 |
| V-BR12 | A token that cannot be priced, routed, is not on the network, or needs SOL for fees is excluded, with its reason. | `ExcludedTokenDto.reason` |
| V-BR13 | A dust plan uses at most 3 tokens on mainnet and at most 2 on devnet. | `MIX_MAX_LEGS`, `ATOMIC_MAX_LEGS` |
| V-BR14 | Fee cover (sponsored) works with USDC only on devnet plans; the buyer repays the fee in USDC inside the same transaction. | `PLAN_SPONSORED_SOL_TEXT`, `reimbursementUsdcMinor` |
| V-BR15 | Mainnet invoices can only be created and paid while live payments are open (`liveEnabled`); otherwise `NETWORK_DISABLED`. | `GET /api/health`, `FieldErrorReason.NETWORK_DISABLED` |
| V-BR16 | The wallet preview is always mainnet and read-only. Nothing is signed. | `POST /api/preview/*` |
| V-BR17 | CoinGecko attribution accompanies every price, FX rate, wallet value and safety result. | `TEAM_BRIEFING.md` §3 |
| V-BR18 | A receipt carries only the status until the invoice is paid. | `GET /api/receipts/{id}` |
| V-BR19 | No silent fallback to stale or mocked data when CoinGecko or RPC is down. | `TEAM_BRIEFING.md` §8 |
| V-BR20 | A user may update only their own profile; only an admin may change role or status; an admin cannot delete their own account. | `enums/auth.ts` |
| V-BR21 | Passwords are 8 to 72 characters. | `PASSWORD_MIN_LENGTH`, `PASSWORD_MAX_LENGTH` |

## 10. Success metrics

| ID | Metric | Target | How measured |
| --- | --- | --- | --- |
| V-M1 | Invoice created → first payment submitted | ≥ 60% in hallway tests | Count in a scripted test of 5 first-time users |
| V-M2 | Quote → signed payment within the 60 s lock | ≥ 80% of attempts | Ratio of `POST /payments` without `QUOTE_EXPIRED` |
| V-M3 | Submitted payment → server-verified receipt | 100% of valid payments | `PAID` status reached, receipt readable |
| V-M4 | Time from opening the checkout to signing | < 45 s for a first-time buyer | Hallway test stopwatch |
| V-M5 | Unassisted completion | 4 of 5 testers need no help | Hallway test |

## 11. KPIs

- Invoices created per day (backend count of `PaymentIntent`).
- Share of invoices reaching `PAID`, `PARTIAL`, `UNMATCHED`, `EXPIRED`.
- Share of payments by `PaymentStatus`.
- Share of payments using a non-USDC token (proves the "any token" claim).
- Share of payments using a dust plan; share using fee cover.
- Quote expiry rate (`QUOTE_EXPIRED` per quote).
- Error-code frequency per `PayErrorCode`.
- Wallet previews run per day.
- Registered users per period (`GET /api/stats/users/series`).

No analytics endpoint exists for the invoice and payment KPIs; they are read from the database by the backend owner. A KPI dashboard in the frontend is a **No endpoint** need (§19).

## 12. North Star metric

**Verified fiat value settled through AnyPay** — the sum of `fiatMinor` across invoices reaching `PAID`, per currency.

It moves only when a real merchant is really paid in full and the server has proven it, which is the whole product in one number.

## 13. Governance

| Area | Owner | Rule |
| --- | --- | --- |
| Backend, money, status, `openapi.json`, enums | Emmanuel (`@Hckerson`) | The frontend consumes; changes arrive through `pnpm contract` |
| Frontend, `lib/constants.ts`, `components/ui`, `lib/contract` sync | cage4d | Per `TEAM_BRIEFING.md` §4 |
| Product scope (this design OS) | Team lead | Removal of a specified feature needs an explicit instruction naming it |
| Visual design | Decided per page at build time, with the owner | Every UI question is logged in `docs/owner-decisions.md` |
| New dependencies | The `stackcraft` skill, recorded in `docs/stack.md` | Nothing installs before approval |
| Error copy | `lib/pay/constants.ts` | Each `PayErrorCode` and `FieldErrorReason` maps to plain words there |

**Tier: consumer.** Governance stays light: two owners, one seam (the HTTP contract), and no cross-product consistency layer.

## 14. Platform constraints

| ID | Constraint | Consequence |
| --- | --- | --- |
| V-C1 | Hard deadline 15 Dec 2026, 23:59:59 UTC | Under one week of build time remains; priority follows the judging criteria |
| V-C2 | `@solana/web3.js` v1 and `@solana/pay` 0.2 are pinned on purpose | No upgrade during the hackathon (`TEAM_BRIEFING.md` §7) |
| V-C3 | Jupiter routes on mainnet only | Devnet payments are direct SOL or USDC transfers |
| V-C4 | CoinGecko prices mainnet tokens only | The mainnet preview exists so evaluators see the long tail |
| V-C5 | Plan throttle `PLAN_THROTTLE_LIMIT` = 4 per minute per client; re-picks `PLAN_REPICK_LIMIT` = 2 | `RATE_LIMITED` with `retryAfter` is an expected state |
| V-C6 | Blink and Solana Pay POSTs limited to `ACTION_POST_THROTTLE_LIMIT` = 10 per IP per minute | Same |
| V-C7 | dial.to is paused and Phantom no longer renders Blinks | The Blink is demonstrated on AnyPay's own checkout |
| V-C8 | All CoinGecko and Jupiter calls are server-side | The frontend never holds an API key |
| V-C9 | The wallet adapter talks to Solana only through `POST /api/rpc/{network}` | Allow-listed methods only |
| V-C10 | Hosting on Vercel; Neon Postgres; Upstash Redis | Frontend and backend deploy separately |

## 15. Product principles

How the product behaves and treats its users. No visual decisions.

1. **Plain words, always.** "Pay ₦25,000 with your BONK", never "swap ExactIn via route". No term a first-time user would need to look up.
2. **The server is the truth.** The product never tells a user something is paid, priced or safe unless the backend said so.
3. **Show the price before the signature.** The buyer sees exactly what leaves their wallet and what the merchant receives before the wallet opens.
4. **Every failure has a next step.** Each error names what happened, whether money moved, and the one thing to do next.
5. **Nothing was charged unless it was.** When a payment fails before landing, say so explicitly.
6. **Never hide time pressure.** The quote's remaining time is always knowable, including to screen readers at set intervals.
7. **Only offer what can work.** Tokens that cannot pay are left out with their reason, not shown as choices that fail.
8. **Credit the data.** CoinGecko attribution travels with the data it describes.
9. **Idempotent by default.** Any action can be retried safely; the product never double-charges.
10. **No account to pay or get paid.** Accounts exist for profile and admin only.

## 16. Implementation philosophy

- **Contract first.** Every page reads and writes through `@/lib/contract`, generated from `../backend/openapi.json`. When the spec and the backend disagree, the backend wins and this OS is corrected.
- **Logic in `lib/`, presentation at build time.** The existing hooks and pure functions in `lib/pay`, `lib/hooks`, `lib/receipt`, `lib/wallet` are reused; pages compose them.
- **One source of truth for copy and constants.** Routes, durations, enums and copy used twice live in `lib/constants.ts` or `lib/<feature>/constants.ts` (project rule 1).
- **Scope is preserved.** Not built is a status in Phase 8, never a deletion.
- **Build in judging order.** Invoice → checkout → receipt → preview first; account and admin after.

## 17. Non-goals

| ID | Non-goal | Why |
| --- | --- | --- |
| V-N1 | Custody of funds | Settlement goes straight to the merchant's wallet |
| V-N2 | Card or bank payments | Out of the Solana track |
| V-N3 | Merchant accounts that own invoices | No endpoint today (§19) |
| V-N4 | Refunds and cancellations initiated from the frontend | No endpoint; `CANCELLED` is shown when the backend sets it |
| V-N5 | Token trading or a portfolio view | The preview is read-only evidence, not a wallet |
| V-N6 | Rust or Anchor programs | 100% TypeScript (`TEAM_BRIEFING.md` §4) |
| V-N7 | Copying the Builder Kit wallet recipe's code or layout | Disqualifying (`TEAM_BRIEFING.md` §2) |
| V-N8 | Any mocked or fabricated price | Disqualifying |

## 18. Future scalability considerations

- **Invoice ownership.** When the backend links `PaymentIntent` to `User`, a merchant home with invoice history becomes possible (Phase 3 future expansion).
- **Notifications.** A paid-invoice notification needs a webhook or push endpoint.
- **More currencies.** `FiatCurrency` is an enum; the frontend reads currencies from `GET /api/fx`, so new ones need no frontend change.
- **More legs.** `MIX_MAX_LEGS` is backend-owned; the frontend renders whatever `legs` the plan returns.
- **Scale target.** A public demo under hackathon judging; binding limits are the plan throttle, the CoinGecko plan's rate limit (500 RPM on the Analyst plan) and the invoice limits. The frontend caches FX and limits through TanStack Query and never polls faster than `STATUS_POLL_MS` (2 s).

## 19. Assumptions

| ID | Assumption | Type | Waits on |
| --- | --- | --- | --- |
| A1 | Merchant invoice history | **No endpoint** | A `GET /api/invoices` scoped to a user, and an owner field on `PaymentIntent` |
| A2 | Notifications when an invoice is paid | **No endpoint** | A notification or webhook endpoint |
| A3 | Messages between merchant and buyer | **No endpoint** | Not planned |
| A4 | Change password with a current-password check | **No endpoint** | `POST /api/users/me/password` (the frontend action `lib/actions/change-password.ts` calls it today and handles its 404). `PATCH /api/users/{id}` accepts `password` without the current one |
| A5 | Invoice and payment KPI dashboard | **No endpoint** | Stats endpoints for intents and payments |
| A6 | Cancelling an invoice | **No endpoint** | A cancel endpoint; `CANCELLED` exists in `IntentStatus` |
| A7 | Sign out ends the frontend session only | Assumption | The backend issues stateless bearer tokens with no revoke endpoint |
| A8 | The sample whale address used by the preview is a public mainnet wallet | Assumption | `PREVIEW_SAMPLE_ADDRESS` in `lib/pay/picker-constants.ts` |
