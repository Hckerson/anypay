# Handoff: Zero SOL and Dust pays

Two new ways to pay. Both are in the regenerated contract (`lib/contract/routes.ts`, `lib/contract/schemas.ts`); every name below is a field or route key from it. All amounts are integer strings: USDC minor units have 6 decimals, token base units use the token's decimals.

## 1. Zero SOL: AnyPay covers the network fee

A buyer with no SOL can still pay. AnyPay's relayer pays the fee (and any new account's rent), and the buyer repays it in USDC inside the same transaction.

**Quote:** `routes.checkoutQuote(id)` → `POST /api/pay/{id}/quotes`

```json
{ "owner": "<wallet>", "mint": "<token mint>", "sponsored": true }
```

The `QuoteResponseDto` adds:
- `sponsored`: `true` when the fee is covered.
- `reimbursementUsdcMinor`: the USDC repaying AnyPay, already included in what the buyer sends. `null` when the buyer pays their own fee.

**Sign:** the relayer is the transaction's fee payer, so the wallet signs as owner only. Use the wallet's normal `signTransaction`; don't change the fee payer and don't expect the wallet to show a SOL fee.

**Submit:** unchanged. `routes.checkoutSubmit(id)` with `{ quoteId, signedTransaction }`, then poll `routes.checkoutStatus(id)`.

**Scan:** each `TokenOptionDto` has `feeCovered`. When it's `true`, the token is payable only with the fee covered, so quote it with `sponsored: true`. These tokens used to show up in `excluded` as `NEEDS_SOL_FOR_FEES`. They still do when fee cover is off.

**UI:**
- Show **"Network fee covered by AnyPay"** on the checkout when `sponsored` is `true`.
- Show the reimbursement as its own line (e.g. "Network fee (repaid to AnyPay): $0.37"), formatted from `reimbursementUsdcMinor`.

## 2. Dust pays: up to 3 tokens pay one bill

**Plan first.** Both routes return `PlanResponseDto`:
- `routes.planPreview()` → `POST /api/preview/plan`. Any mainnet wallet, read-only, nothing signed. Body: `{ address, fiatCurrency, fiatMinor, sponsored? }`, where `fiatCurrency` is `NGN | USD | EUR | GBP` and `fiatMinor` is kobo or cents.
- `routes.planPlan(id)` → `POST /api/pay/{id}/plan`, for a real invoice. Body: `{ owner, sponsored? }`.

`PlanResponseDto` fields:
- `legs`: at most 3, in spending order.
- `payable`: `true` when every leg simulated and the bill is covered. Only offer "Pay" when this is `true`.
- `shortUsdcMinor`: `"0"` when covered; otherwise how much is still missing.
- `targetUsdcMinor`: the bill in USDC.
- `sponsored`: whether AnyPay covers each leg's fee.
- `dropped`: mints that were tried and dropped (no route or a failed simulation).
- `plannedAt` and `source`.

Each leg (`PlanLegDto`):
- `mint` and `symbol`.
- `outUsdcMinor`: the leg's share of the bill.
- `inBaseUnits`: the tokens it spends, or `null` if no route was built.
- `reimbursementUsdcMinor`: the leg's fee repayment, or `null`.
- `ok`: `true` shows ✅, `false` shows ❌.
- `failure` and `failureText`: why a leg can't pay.

**Quote the plan:** `routes.checkoutQuoteBatch(id)` → `POST /api/pay/{id}/quotes/batch`

```json
{ "owner": "<wallet>", "sponsored": false,
  "legs": [{ "mint": "<leg.mint>", "outUsdcMinor": "<leg.outUsdcMinor>" }] }
```

Send each leg as **`{ mint, outUsdcMinor }` only**. The API rejects unknown fields with **422**, so don't pass a whole `PlanLegDto`. The rules are 1 to 3 legs, distinct mints, and a total no larger than what's still owed. Any reimbursement is added on top by the server.

The response is `{ quotes: QuoteResponseDto[] }`, one per leg in request order.

**Sign and submit:**
1. Sign every `quotes[i].transaction` in **one wallet approval** with `signAllTransactions`.
2. POST each signed transaction to `routes.checkoutSubmit(id)` with its own `quoteId`:
   - If `quotes[0].createsAccounts` is `true`, submit leg 0 alone and wait until it lands (its payment shows in `routes.checkoutStatus(id)`, or its signature confirms). Then submit the rest; they rely on the USDC account leg 0 creates.
   - Otherwise submit them all.
3. Poll `routes.checkoutStatus(id)`. `status` goes `PARTIAL` (some legs landed) → `PAID`. `remainingMinor` shows what's left.

If a submit fails partway, the invoice stays `PARTIAL`. Re-plan or re-quote for the remaining amount; never resend an expired quote (`QUOTE_EXPIRED`, 410).

## 3. Errors to handle

Errors come as `ApiErrorDto`: `{ statusCode, message, error, code, retryAfter? }`. Branch on `code`.

| `code` | HTTP | Where | Show |
|---|---|---|---|
| `SPONSOR_UNAVAILABLE` | 503 | quotes, batch, plan, preview plan | Fee cover is off right now. Offer the fallback: "Add a little SOL and pay your own fee", i.e. re-quote without `sponsored`. |
| `ROUTING_UNAVAILABLE` | 503 on quotes and batch; a leg's `failure` in a plan | The swap service is down. Say **"Try again"**, not "pick another token": the token is fine. |
| `ROUTE_UNAVAILABLE` | 503, or a leg's `failure` | No route for this token. Here "pick another token" is right. |
| `RATE_LIMITED` | 429 | everywhere | Wait `retryAfter` seconds (also sent as the `Retry-After` header). Plans allow 4 requests per minute. |
| `INSUFFICIENT_BALANCE` | 422 | quotes, batch | For a batch, the legs together need more than the wallet holds. Nothing was booked. |

## 4. Devnet limits

- **Plans work on devnet invoices.** `POST /api/pay/{id}/plan` on a devnet invoice plans over the wallet's devnet USDC and native SOL, at most 2 legs. `/api/preview/plan` still takes mainnet wallets only.
- **Devnet plan order:** devnet USDC alone if it covers; otherwise all the USDC topped up with SOL; otherwise SOL alone. If none covers, the plan pays as much as it can and `shortUsdcMinor` says what is missing.
- **SOL is priced live** (CoinGecko), the same rate a devnet quote uses. The SOL leg leaves the wallet its rent and each leg's fee.
- **Each devnet leg is built and funding-checked** exactly as the batch would, so an `ok` leg quotes. `skipped` is always empty on devnet.
- **Sponsored devnet plans** use USDC only; the leg's `reimbursementUsdcMinor` is repaid from the same USDC. If the USDC falls short and the wallet holds SOL, SOL appears in `dropped` with `failure: VALIDATION` and a `failureText` saying to turn fee cover off to spend SOL.
- **A devnet batch is at most 2 legs:** native SOL (wrapped SOL mint) and devnet USDC, the only devnet payment tokens.
- **Sponsored on devnet** works with devnet USDC only. A SOL payer pays its own fee, so `sponsored` with SOL returns `VALIDATION`.

## 5. Added on 10 Dec

All of these are in the regenerated contract.

- **Typed enums.** `ApiErrorDto.code`, `PlanLegDto.failure` and `PlanDroppedDto.failure` are now typed as `PayErrorCode`, and `PlanSkippedDto.level` as `SafetyLevel`. Before this they came through as `z.unknown()`, so no parsing is needed now.
- **Network.** `routes.healthCheck()` returns `{ status, network, liveEnabled }`. `network` is `MAINNET` when live payments are on, otherwise `DEVNET`. Use it for the header's network chip, and disable "Mainnet" in the invoice form while `liveEnabled` is `false`.
- **Invoice limits.** `routes.invoicesLimits()` → `GET /api/invoices/limits` returns `{ limits: [{ fiatCurrency, minMinor, maxMinor }] }`, one entry per currency. Amounts are integer strings in kobo or cents. Validate the amount field against these.
- **Field errors.** Every `VALIDATION` (422) now carries `fields: [{ field, reason }]`, where `reason` is `BELOW_MIN | ABOVE_MAX | INVALID_ADDRESS | NETWORK_DISABLED | INVALID`.
  - Invoice creation reports every failing field at once, for example `fiatMinor`, `destination` and `network`.
  - Request-shape errors use nested paths such as `legs.1.outUsdcMinor`.
  - `message` is unchanged.
- **Receipts.** Each payment adds `symbol` and `decimals`. `symbol` is `null` on payments made before 10 Dec; show a shortened mint for those. The receipt adds `fxRateScale`: `fxRateScaled` is fiat units per USDC × 10^`fxRateScale`.
- **Plan legs** add `decimals`, so `inBaseUnits` can be shown as a token amount.
- **Rate limits.** Every 429, including the per-route throttle (plans allow 4 per minute), now has `code: RATE_LIMITED` and `retryAfter` in the body, as well as the `Retry-After` header.

## 6. The two panels

1. **Checkout:** "Network fee covered by AnyPay". Show it when the chosen option has `feeCovered: true`, or the quote has `sponsored: true`. Include the reimbursement line from §1. It replaces the old "Needs a little SOL for network fees" dead end.
2. **"Preview with a real wallet": the dust plan panel.**
   - Input: a wallet address and a bill (currency and amount).
   - Call `routes.planPreview()` and list the legs: symbol, `outUsdcMinor` as dollars, and ✅/❌ with `failureText` for any ❌.
   - Show "Covered" when `payable` is `true`, or "Short by $X" from `shortUsdcMinor`.
   - Mention `dropped` tokens in a muted line.
   - Read-only: there's no pay button here.
