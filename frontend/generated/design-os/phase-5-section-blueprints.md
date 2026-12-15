# Phase 5 — Section Blueprints

AnyPay Design OS · Version 1.0 · Generated 2026-12-12

Previous: [Phase 4 — Page Blueprints](phase-4-page-blueprints.md) · Next: [Phase 6 — Interaction Contracts](phase-6-interaction-contracts.md)

Every page in [Phase 4](phase-4-page-blueprints.md) is broken into sections by the job each one does. Section IDs are the ones named in each page's Dependencies line; no section solves two unrelated jobs. Sections describe behaviour only: what data they need, what the user can do, what the user is told in each state. What a section shows, how it looks and where it sits are decided when the page is built.

Conventions used in every section:

- **Error codes** refer to the Phase 2 catalogue (E-xxx); the copy lives in `PAY_ERROR_COPY` and `FIELD_ERROR_COPY` (`lib/pay/constants.ts`) and the recovery action in `PAY_ERROR_ACTION`, labelled by `ACTION_LABEL` (`lib/pay/pay-copy.ts`).
- **Announcements** go through X-S3 (`lib/announce.ts`).
- **Attribution** goes through X-S1 wherever market data appears (`V-BR17`).
- **The backend decides** prices, rankings, safety levels and "paid" (`V-BR1`). No section computes them.

---

## Table of contents

1. P01 Invoice creation: P01-S1 – P01-S5
2. P02 Checkout: P02-S1 – P02-S10
3. P03 Receipt: P03-S1 – P03-S5
4. P04 Wallet preview: P04-S1 – P04-S4
5. P05 Sign in: P05-S1
6. P06 Register: P06-S1
7. P08 Profile and settings: P08-S1 – P08-S4
8. P09 Users: P09-S1 – P09-S3
9. P10 User detail: P10-S1 – P10-S3
10. P11 Sign-up stats: P11-S1 – P11-S3
11. P12 and P13: P12-S1, P13-S1
12. Cross-cutting: X-S1 – X-S3
13. State coverage matrix
14. Assumptions

P07 (Dashboard entry) has no sections: it redirects and never renders (Phase 3 §13).

---

## 1. P01 Invoice creation

### P01-S1 — Product promise

- **Purpose:** tell a merchant, in one sentence, what AnyPay does for them, and offer the read-only preview as evidence.
- **Responsibilities:** state the promise (priced in your currency, paid in USDC, your customer pays with any token); offer the way to P04.
- **Data requirements:** none.
- **Interaction model:** read; optionally follow the way to P04.
- **Device needs:** readable in a glance on a phone while standing with a customer.
- **Accessibility requirements:** the promise is real text, part of the page's heading structure; the way to P04 has a name that makes sense out of context.
- **Loading states:** none (static).
- **Error states:** none.
- **Empty states:** none.
- **Reuse potential:** low; the promise sentence lives in a constant so the README and metadata description reuse the same words.
- **Technical notes:** server-rendered; no client JavaScript.

### P01-S2 — Network availability

- **Purpose:** decide and state which networks a new invoice can use.
- **Responsibilities:** read health once; offer mainnet only while `liveEnabled` is true; when mainnet is closed or health is unreachable, state that the invoice will use devnet test money and why.
- **Data requirements:** `GET /api/health` (`status`, `network`, `liveEnabled`).
- **Interaction model:** when both networks are open, the merchant chooses one (default devnet); otherwise no choice is offered and the reason is stated.
- **Device needs:** same on all devices.
- **Accessibility requirements:** the choice, when offered, is a single labelled group; the label uses `NETWORK_LABELS`; the closed-mainnet reason is associated with the group as its description.
- **Loading states:** until health answers, devnet is the network and mainnet is stated as being checked.
- **Error states:** health unreachable → mainnet stated as unavailable; devnet unaffected. A server `NETWORK_DISABLED` on submit (E-F4) is handled by P01-S3 and also switches this section to the closed state.
- **Empty states:** none.
- **Reuse potential:** the network label rule is shared with P02-S1, P03-S1 and P04-S2.
- **Technical notes:** health is fetched server-side and passed as initial data; never re-polled on this page.

### P01-S3 — Invoice details

- **Purpose:** capture and validate everything `POST /api/invoices` needs, and create the invoice exactly once.
- **Responsibilities:** take currency, amount, destination wallet, optional note and the network from P01-S2; validate against live limits and address rules; submit once per attempt with an idempotency key; map field errors back to the input that caused them.
- **Data requirements:** `POST /api/invoices` with `fiatCurrency`, `fiatMinor` (string of integer minor units), `destination`, `note?`, `network`, carrying `Idempotency-Key`; limits from P01-S4.
- **Interaction model:** the merchant supplies values in any order; validation runs on leaving an input and on submit, never on each keystroke for the address; submit is disabled only while a request is in flight; the currency defaults to `DEFAULT_FIAT_CURRENCY`.
- **Device needs:** numeric entry for the amount on phones; paste for the address; the note accepts up to 140 characters (`V-BR4`) with the remaining count perceivable.
- **Accessibility requirements:** every input has a programmatic label and, where relevant, a description (limits, note length); errors are linked to their input with `aria-describedby` and `aria-invalid`; on a failed submit, focus moves to an error summary that links to each invalid input; success is announced and focus moves to P01-S5.
- **Loading states:** submitting → busy state announced politely; repeat submits ignored.
- **Error states:** E-F1 `BELOW_MIN`, E-F2 `ABOVE_MAX` (message names the currency's minimum or maximum, formatted from the live limit), E-F3 `INVALID_ADDRESS`, E-F4 `NETWORK_DISABLED`, E-F5 `INVALID`; E-VALIDATION without `fields` → summary only; E-RATE_LIMITED → retry offered after `retryAfter`; E-PRICE_UNAVAILABLE on create → retry, input kept; offline → X-S2, submit held.
- **Empty states:** nothing entered → no errors shown until the merchant submits or leaves an input.
- **Reuse potential:** the amount-in-a-currency input behaviour is reused by P04-S4.
- **Technical notes:** the decimal typed is converted to minor units by `lib/money.ts`; the schema composes the generated `CreateInvoiceDto` schema; the idempotency key comes from `crypto.randomUUID()` per attempt and is kept across retries of that attempt; a changed value after a failure starts a new attempt.

### P01-S4 — Live rate and limits

- **Purpose:** show what the typed amount is worth in USDC at the current rate and the range allowed for the chosen currency, with attribution.
- **Responsibilities:** read FX and limits; present the equivalent as an indication, not the invoice target (the server fixes the target at creation); expose the min and max for P01-S3's validation; state when the rate was quoted.
- **Data requirements:** `GET /api/fx` (`rates[]` with `fxRateScaled`, `decimals`, `minMinor`, `maxMinor`; `scale`, `quotedAt`, `source`); `GET /api/invoices/limits` when FX fails.
- **Interaction model:** passive; updates as amount and currency change; refreshes when the cached rate is older than `QUERY_STALE_MS`.
- **Device needs:** perceivable without scrolling away from the amount on a phone.
- **Accessibility requirements:** the equivalent is a live region with polite politeness, debounced so a screen reader is not flooded while typing; the limits are text associated with the amount input as its description.
- **Loading states:** "loading rate" for the equivalent; limits stated as loading; P01-S3 still accepts input.
- **Error states:** FX `503` (E-PRICE_UNAVAILABLE) or `429` (E-RATE_LIMITED) → the equivalent is withheld with a retry, never estimated; limits come from `GET /api/invoices/limits`; if both fail, limits are stated as unavailable and the server validates on submit.
- **Empty states:** no amount → no equivalent.
- **Reuse potential:** the FX read is shared with P04-S4 (same query key).
- **Technical notes:** conversion for display uses `lib/money.ts` with the returned scale; no FX value is ever stored in a constant (`V-BR3`).

### P01-S5 — Share targets

- **Purpose:** give the merchant every way to send a created invoice to the customer.
- **Responsibilities:** offer the checkout link at once (from `checkoutPath`), then the Solana Pay request as a scannable code and the Blink URL; copy any of them; open the checkout to watch it.
- **Data requirements:** `checkoutPath` from `POST /api/invoices`; `GET /api/pay/{id}/links` (`checkoutPath`, `actionUrl`, `blinkUrl`, `solanaPayUrl`).
- **Interaction model:** copy a target; scan the code from another device; open the checkout.
- **Device needs:** on a phone the code must be scannable by a second phone held up to it; on desktop, copy is the main path.
- **Accessibility requirements:** the scannable code has a text alternative that states what it is and is accompanied by the same request as copyable text; copy results are announced (`ADDRESS_COPIED`-style success, `COPY_FAILED` on refusal).
- **Loading states:** checkout link ready immediately; the code and Blink state that they are loading.
- **Error states:** links `404` (E-NOT_FOUND) or `422` (E-VALIDATION) → the checkout link still works and the other targets offer retry; clipboard refused → `COPY_FAILED`, the text stays selectable.
- **Empty states:** before an invoice exists, this section is not present.
- **Reuse potential:** reused by P02-S9 for a merchant watching the checkout.
- **Technical notes:** the code is rendered with `qrcode.react` from `solanaPayUrl`; the Solana Pay request pays SOL on devnet and USDC on mainnet when no token is named (backend rule).

---

## 2. P02 Checkout

### P02-S1 — Bill

- **Purpose:** let the buyer know who they are paying, how much, on which network, and whether the bill can still be paid.
- **Responsibilities:** state the fiat amount and currency, what the vendor receives in USDC, the vendor's wallet (shortened, copyable in full), the note or that there is none, the network, and the status label.
- **Data requirements:** `GET /api/pay/{id}` (`fiatCurrency`, `fiatMinor`, `usdcTargetMinor`, `destination`, `note`, `network`, `status`), server-rendered.
- **Interaction model:** read; copy the vendor address.
- **Device needs:** fully perceivable on a phone before the buyer connects anything.
- **Accessibility requirements:** amounts are read as words a screen reader pronounces correctly (currency name, not only a symbol); the status label is text, never colour alone; the address copy has an accessible name (`COPY_ADDRESS_LABEL`).
- **Loading states:** none on the client; the segment loading state covers server rendering.
- **Error states:** `404` → P12 with `BILL_NOT_FOUND`; any other load failure → `BILL_ERROR` with retry (`BILL_COPY.loadFailed`).
- **Empty states:** no note → `BILL_COPY.noNote`.
- **Reuse potential:** the amount-and-vendor summary is reused by P03-S2 and by the Open Graph metadata.
- **Technical notes:** labels from `BILL_COPY` and `INVOICE_STATUS_MARKS` (`lib/bill/constants.ts`); status updates come from P02-S2, not from re-reading this endpoint.

### P02-S2 — Payment progress

- **Purpose:** keep the invoice's live status, received amount and remaining amount truthful while payments are in flight, and route the buyer when it ends.
- **Responsibilities:** poll status while any payment is pending; state received of target and remaining; react to each `IntentStatus`; move the buyer to P03 on `PAID` after their own payment.
- **Data requirements:** `GET /api/pay/{id}/status` (`status`, `usdcTargetMinor`, `usdcReceivedMinor`, `remainingMinor`, `payments[]` with `status`, `signature`, `submittedAt`).
- **Interaction model:** passive while polling every `STATUS_POLL_MS`; after `LANDING_TIMEOUT_MS` without a terminal status, polling pauses and the buyer can resume it.
- **Device needs:** polling survives the buyer switching to the wallet app and back (resumes on visibility).
- **Accessibility requirements:** status changes are announced once each (polite; `PAID`, `UNMATCHED` and failures assertive); progress has a text equivalent (`BILL_COPY.received`, `BILL_COPY.remaining`, `PAY_COPY.progressLabel`).
- **Loading states:** waiting for a status after a submit → `PAY_COPY.confirming`.
- **Error states:** status request failing → keep the last known status, state that it couldn't refresh, retry on the next tick; E-W4 `LANDING_TIMED_OUT` → resume on request and point to the receipt route.
- **Empty states:** no payments yet → the bill is waiting for payment (`OPEN` label).
- **Reuse potential:** the status-to-message mapping is shared with P03-S5.
- **Technical notes:** `use-payment-status`; terminal checks via `isTerminalInvoice` and `TERMINAL_INVOICE_STATUSES`; the frontend never infers paid from the wallet (`V-BR1`). Status states: `OPEN` waiting; `PARTIAL` part paid, remaining stated, "Pay the rest" offered (`PAY_COPY.payRest`); `PAID` done, `PAY_COPY.paid` then P03; `UNMATCHED` could not be verified, never "paid"; `EXPIRED` can't be paid, ask the vendor for a new bill; `CANCELLED` can't be paid. Payment states as in `LEG_STATUS_MARKS`: `PENDING`, `CONFIRMED`, `SHORT`, `UNMATCHED`, `DUPLICATE` (recorded and flagged, nothing double-counted), `FAILED`.

### P02-S3 — Wallet connection

- **Purpose:** get the buyer's wallet address so the checkout can price their tokens, and keep it while they pay.
- **Responsibilities:** detect wallets, preferring Phantom and Solflare (`PREFERRED_WALLETS`); connect; restore a previous connection silently; disconnect or switch; on phones without an injected wallet, hand off to the wallet app's browser with the bill's URL.
- **Data requirements:** none from AnyPay's API; the wallet adapter reaches Solana through `POST /api/rpc/{network}` for the invoice's network.
- **Interaction model:** choose a wallet → approve in the wallet → connected; on return the connection restores (`WALLET_COPY.reconnecting`).
- **Device needs:** desktop uses the extension; phones use the wallet app's in-app browser via the browse deep link (`lib/wallet/links.ts`), or a download link when none is installed.
- **Accessibility requirements:** the wallet choice is a labelled set reachable by keyboard; the waiting-for-approval state is announced (`WALLET_COPY.connecting`); the connected address is announced once.
- **Loading states:** restoring; waiting for the wallet's approval.
- **Error states:** approval rejected → retry (`WALLET_COPY.retry`); wallet errors mapped by `lib/wallet/errors.ts`; no wallet detected → `WALLET_COPY.noneDesktop` or `noneMobile` with get and open-in-app options.
- **Empty states:** not connected → `PAY_COPY.connect`.
- **Reuse potential:** the only wallet connection in the product; P04 never connects a wallet.
- **Technical notes:** `use-wallet-connect`; view states `WALLET_VIEW` and trigger states `WALLET_TRIGGER` (`lib/wallet/constants.ts`); the wallet provider is mounted for the checkout route only.

### P02-S4 — Token choice

- **Purpose:** let the buyer choose which token pays, from the tokens the server says can.
- **Responsibilities:** run the scan for the connected wallet; present `options` in the server's order with each one's safety level, value, whether it covers the bill (`covers`), whether it needs fee cover (`feeCovered`) and any premium over market (`premiumBps`); default to `suggestedIndex`; honour `?mint=` when that mint is among the options; state each `excluded` token's reason; offer the dust plan (P02-S6) when no option covers the bill or the buyer asks; require a deliberate confirmation for a `RISKY` token.
- **Data requirements:** `POST /api/pay/{id}/scan` with `owner` → `options[]` (`TokenOptionDto`), `excluded[]` (`ExcludedTokenDto` with `reason` `NO_PRICE` | `NO_ROUTE` | `NOT_ON_NETWORK` | `NEEDS_SOL_FOR_FEES` and `reasonText`), `suggestedIndex`, `remainingUsdcMinor`, `scannedAt`, `source`; `GET /api/tokens/{mint}/cost?intentId=&owner=` for a routed cost on request.
- **Interaction model:** single choice among options; changing the choice discards any quote held for the previous one; choosing a `RISKY` token asks for confirmation (`RISKY_CONFIRM_COPY`) before P02-S7 runs.
- **Device needs:** every option's safety and value perceivable on a phone without horizontal scrolling; long lists stay keyboard and screen-reader navigable.
- **Accessibility requirements:** the set of options is a single-select group with roving focus; each option's accessible name includes symbol, amount held, value, safety label (`SAFETY_LABEL`) and whether it covers the bill; the suggested option is identified in text (`PICKER_COPY.suggested`); the count found is announced (`PICKER_COPY.found`).
- **Loading states:** `PICKER_COPY.loading`; previous results are marked stale, not presented as current.
- **Error states:** scan failure → `PICKER_COPY.error` with retry; E-RPC_UNAVAILABLE, E-PRICE_UNAVAILABLE → retry; E-RATE_LIMITED → retry after `retryAfter`; E-INVOICE_NOT_PAYABLE → section withdrawn, P02-S2 states why.
- **Empty states:** no options → `PICKER_COPY.empty` with `PICKER_COPY.emptyHint`, the excluded reasons, the dust plan when two or more holdings exist, and P02-S10 on devnet; nothing priced → `PICKER_COPY.unpriced`.
- **Reuse potential:** the per-token safety and value statement is shared with P04-S2.
- **Technical notes:** `use-scan`; copy in `PICKER_COPY` (`lib/pay/picker-constants.ts`); never re-sorted or filtered by the client (`V-BR1`); `NEEDS_SOL_FOR_FEES` appears only when fee cover is off. Safety states: `SAFE` "Safe to pay with"; `CAUTION` "Low liquidity, may cost more"; `RISKY` "Risky token", confirmation required; `UNKNOWN` "Can't check", stated, never treated as safe.

### P02-S5 — Safety detail

- **Purpose:** explain, in plain words with the measured values, why a token has its safety level.
- **Responsibilities:** fetch the detail for one token on request; state each reason's `text` and `measured` value; state the rules version and source; give the buyer the way back to their choice.
- **Data requirements:** `GET /api/tokens/{mint}/safety` (`level`, `reasons[]` with `code`, `text`, `measured`; `rulesVersion`, `source`).
- **Interaction model:** opened for one token; closes back to where it was opened with focus restored.
- **Device needs:** readable on a phone without losing the buyer's place in the token choice.
- **Accessibility requirements:** reasons are a list with a count; the level is text; focus moves into the detail when it opens and returns to the invoking token when it closes.
- **Loading states:** `SAFETY_STATE_LABEL.checking`.
- **Error states:** `422` invalid mint, `429` throttled, other failure → `SAFETY_STATE_LABEL.failed` with retry; the token choice stays usable.
- **Empty states:** `SAFE` with no reasons → states that no warning applied.
- **Reuse potential:** reused by P04-S3 and P04-S2.
- **Technical notes:** `use-token-safety`. Every reason code has a defined statement drawn from the backend's `text`: `HONEYPOT` (cannot be sold), `MINT_AUTHORITY` (more can be minted), `FREEZE_AUTHORITY` (can be frozen), `TOP_HOLDERS` (a few wallets hold most of it), `LOW_SCORE` (low GeckoTerminal score), `LOW_LIQUIDITY` (thin market, may cost more), `VOLATILE` (large 24 h move), `NO_DATA` (no data to check; level `UNKNOWN`). The frontend never derives a level from reasons.

### P02-S6 — Dust plan

- **Purpose:** let the buyer pay one bill with up to three tokens (two on devnet) when none covers it alone.
- **Responsibilities:** request a plan; state whether it is payable and, if not, how much is short; state each leg's token, amount spent and USDC settled; state legs dropped (with `failureText`) and holdings skipped as risky (with reasons); hand a payable plan to P02-S7 for batch quoting; offer fee cover on devnet with its USDC-only rule.
- **Data requirements:** `POST /api/pay/{id}/plan` with `owner`, `sponsored?` → `legs[]` (`PlanLegDto`), `payable`, `shortUsdcMinor`, `targetUsdcMinor`, `sponsored`, `dropped[]`, `skipped[]`, `plannedAt`, `source`.
- **Interaction model:** request → review → accept (to P02-S7) or go back to single-token choice; changing fee cover re-plans.
- **Device needs:** the legs' amounts stay legible on a phone.
- **Accessibility requirements:** legs are an ordered list (the server's spending order) with a count; the payable or short outcome is announced; short amount stated in text (`PICKER_COPY.planShort`).
- **Loading states:** `PAY_COPY.planning` / `PICKER_COPY.planChecking`.
- **Error states:** E-RATE_LIMITED (plan throttle, 4 per minute) → countdown from `retryAfter`; E-RPC_UNAVAILABLE, E-ROUTING_UNAVAILABLE, E-PRICE_UNAVAILABLE → retry; E-INSUFFICIENT_BALANCE → re-plan.
- **Empty states:** `payable: false` → `PAY_COPY.notPayable` with `shortUsdcMinor`; no skipped or dropped → nothing stated about them.
- **Reuse potential:** the plan statement is reused by P04-S4 (read-only).
- **Technical notes:** `use-plan`; `PLAN_CHOICE` (`?mint=plan`) opens this section; the client never builds or edits legs (`V-BR1`); with fee cover on devnet, SOL is excluded with the backend's text.

### P02-S7 — Price hold

- **Purpose:** lock the exact price for the chosen token (or each plan leg) and make the remaining time unmistakable.
- **Responsibilities:** request the quote (or batch); state what leaves the wallet (`inBaseUnits` in the token's units), what the vendor receives (`outUsdcMinor`), fee cover (`sponsored`) and its repayment (`reimbursementUsdcMinor`), one-time account setup (`createsAccounts`, `rentLamports`); count down to `expiresAt` on the server clock; block approval once expired; offer a new price.
- **Data requirements:** `POST /api/pay/{id}/quotes` with `owner`, `mint`, `sponsored?` → `QuoteResponseDto`; `POST /api/pay/{id}/quotes/batch` with `owner`, `legs[]` (`mint`, `outUsdcMinor`), `sponsored?` → `quotes[]`.
- **Interaction model:** automatic after a choice; "Get a new price" after expiry or on E-QUOTE_EXPIRED; changing the token discards the hold.
- **Device needs:** the countdown remains perceivable after returning from the wallet app.
- **Accessibility requirements:** the countdown is a timer role that is not continuously announced; announcements happen at `COUNTDOWN_ANNOUNCE_SECONDS` (30 s, 10 s) and at expiry; with less than `COUNTDOWN_WARN_SECONDS` remaining it is stated as running out in text, never by colour alone; WCAG 2.2.1: the buyer can extend by getting a new price, which is always offered.
- **Loading states:** `PAY_COPY.quoting`.
- **Error states:** E-QUOTE_EXPIRED → requote; E-ROUTE_UNAVAILABLE, E-SIMULATION_FAILED, E-AMOUNT_TOO_SMALL → pick another token; E-INSUFFICIENT_BALANCE → re-plan; E-SPONSOR_UNAVAILABLE → pay my own fee (re-quote with `sponsored: false`); E-PRICE_UNAVAILABLE, E-ROUTING_UNAVAILABLE, E-RPC_UNAVAILABLE → retry; E-RATE_LIMITED → wait.
- **Empty states:** no token chosen → `PAY_COPY.pick`.
- **Reuse potential:** none outside the checkout.
- **Technical notes:** `use-quote`, `use-quote-batch`, `use-countdown`; lines built by `quoteLines` (`lib/pay/quote-lines.ts`); time from `serverNow` (`lib/server-clock.ts`); copy `PAY_COPY.youPay`, `merchantGets`, `feeCovered`, `feeRepaid`, `accountRent`, `priceHeldFor`, `expired`. Amounts are formatted, never recomputed.

### P02-S8 — Approve and send

- **Purpose:** get the buyer's signature and submit each signed transaction exactly once.
- **Responsibilities:** ask the wallet to sign (once for all legs where the wallet allows); check the fee payer was not changed when the fee is covered; submit each payment; for plans, submit legs in turn, holding later legs until the previous one lands; state each leg's progress.
- **Data requirements:** `POST /api/pay/{id}/payments` with `quoteId`, `signedTransaction` → `PaymentResponseDto` (`id`, `status`, `signature`, `submittedAt`).
- **Interaction model:** one approve action while the price holds → wallet approval → sending → hand-off to P02-S2 for confirmation; a repeated submit of the same quote returns the original payment (`V-BR10`).
- **Device needs:** works when signing happens in a separate wallet app; the in-flight state survives returning to the page.
- **Accessibility requirements:** each phase is announced (`PAY_COPY.paying`, `submitting`, `confirming`); leg states have text labels (`LEG_COPY`); the approve action states the amount and token in its accessible name.
- **Loading states:** approving; sending; per leg: waiting, sending, sent, landed, failed.
- **Error states:** E-W1 `SIGNING_FAILED` → approve again while the price holds; E-W2 `SIGNER_UNAVAILABLE` → another wallet; E-W3 `FEE_PAYER_CHANGED` → new price; E-QUOTE_EXPIRED (410) → new price, nothing charged; E-SIMULATION_FAILED → nothing charged, pick another token; E-INVOICE_NOT_PAYABLE → stop, P02-S2 states why; E-W5 `LANDING_FAILED` → pay the rest; E-W4 `LANDING_TIMED_OUT` → later legs held, never sent blind.
- **Empty states:** no locked price → approval unavailable, with `PAY_COPY.pick`.
- **Reuse potential:** none.
- **Technical notes:** `use-pay-flow`, `use-pay-batch`, `use-submit`; signing checks in `lib/pay/signing.ts`; leg sequencing in `lib/pay/pay-batch.ts`; the flow state machine in `lib/pay/flow.ts` is rendered, never extended by the page.

### P02-S9 — Share and Blink

- **Purpose:** let a merchant watching the checkout share it again, and demonstrate that the bill is payable from its Blink.
- **Responsibilities:** offer the share targets (P01-S5 behaviour); render the Blink from the action metadata so it can be seen and used on AnyPay's own page (dial.to is paused, `V-C7`).
- **Data requirements:** `GET /api/pay/{id}/links`; `GET /api/actions/pay/{id}` (action metadata: title, icon, label, the pay action and the other-token action); `POST /api/actions/pay/{id}?mint=` with `account` when the Blink is used to pay.
- **Interaction model:** copy or scan a target; use the Blink's pay action, which leads into the wallet signature and status polling like P02-S8.
- **Device needs:** same as P01-S5.
- **Accessibility requirements:** the Blink's actions have accessible names from the action metadata; its icon has a text alternative.
- **Loading states:** links and action metadata load independently.
- **Error states:** action metadata `404`/`422` → the Blink is stated as unavailable, sharing still works; action POST errors map to the same E-codes as P02-S7/S8; the live-payments-closed message from the backend is passed through on mainnet.
- **Empty states:** none.
- **Reuse potential:** P01-S5 share behaviour.
- **Technical notes:** the action URL comes from `actionUrl`; the backend sets the Actions CORS and `X-Action-Version`; the frontend never builds an action URL by hand.

### P02-S10 — Test money help

- **Purpose:** let a devnet buyer with nothing payable get free test money and come back.
- **Responsibilities:** offer the devnet SOL and USDC faucets; state that it is test money; offer a re-scan after funding.
- **Data requirements:** none from the API; `DEVNET_FAUCETS` (`lib/wallet/constants.ts`).
- **Interaction model:** open a faucet in a new tab → return → re-scan (P02-S4).
- **Device needs:** the buyer's address must be easy to copy for the faucet on a phone.
- **Accessibility requirements:** external destinations state that they open in a new tab (`NEW_TAB_HINT`).
- **Loading states:** none.
- **Error states:** none (external sites).
- **Empty states:** present only on devnet invoices when P02-S4 is empty or the buyer asks.
- **Reuse potential:** low.
- **Technical notes:** never offered on mainnet invoices.

---

## 3. P03 Receipt

### P03-S1 — Verification outcome

- **Purpose:** state whether the bill is paid and verified on-chain, and when.
- **Responsibilities:** state the outcome from `status`; for `PAID`, state verified on-chain and `verifiedAt` in UTC; state the network.
- **Data requirements:** `GET /api/receipts/{id}` (`status`, `verifiedAt`, `network`).
- **Interaction model:** read.
- **Device needs:** legible at a glance when shown to someone else on a phone.
- **Accessibility requirements:** the outcome is the page's main heading text; time uses a machine-readable `datetime`.
- **Loading states:** server-rendered.
- **Error states:** `404` → P12; unreachable → P13.
- **Empty states:** non-`PAID` statuses → P03-S5 takes over.
- **Reuse potential:** low.
- **Technical notes:** `RECEIPT_COPY.billPaid`, `verified`, `verifiedAt`; `RECEIPT_TIME_FORMAT` in `RECEIPT_TIME_ZONE`.

### P03-S2 — Amounts

- **Purpose:** state what the bill was, what the vendor received, and any overpay.
- **Responsibilities:** state the fiat amount and currency, the FX rate used (`fxRateScaled` at `fxRateScale`), the USDC target, USDC received, overpay when non-zero, the vendor's wallet and the note.
- **Data requirements:** `GET /api/receipts/{id}` (`fiatCurrency`, `fiatMinor`, `fxRateScaled`, `fxRateScale`, `usdcTargetMinor`, `usdcReceivedMinor`, `overpayMinor`); `GET /api/pay/{id}` for `destination` and `note` (PB-A1).
- **Interaction model:** read; copy the vendor address.
- **Device needs:** legible in print.
- **Accessibility requirements:** label–value pairs are exposed as a description list; amounts pronounced with currency names.
- **Loading states:** server-rendered.
- **Error states:** the invoice read failing → amounts still stated, vendor and note stated as unavailable.
- **Empty states:** overpay of 0 → not stated; no note → stated as none.
- **Reuse potential:** P02-S1 amount summary.
- **Technical notes:** `RECEIPT_COPY.vendorReceived`, `overpaid`, `paidTo`, `note`; formatting via `lib/money.ts`.

### P03-S3 — Payments

- **Purpose:** let anyone check each transaction independently.
- **Responsibilities:** state each payment's token, amount paid, USDC it settled as, status, and signature with an explorer destination for the invoice's cluster.
- **Data requirements:** `GET /api/receipts/{id}` `payments[]` (`mint`, `symbol`, `decimals`, `inBaseUnits`, `usdcDeltaMinor`, `signature`, `status`).
- **Interaction model:** read; open a transaction in Solscan (new tab).
- **Device needs:** every payment's data reachable on a phone without horizontal scrolling.
- **Accessibility requirements:** the payments are a table with a caption (`RECEIPT_COPY.legsCaption`) and `<th scope="col">` column labels, or an equivalent structured list on narrow widths with the same relationships exposed; explorer destinations say they open a new tab.
- **Loading states:** server-rendered.
- **Error states:** none beyond the page.
- **Empty states:** no signature yet → `RECEIPT_COPY.noSignature`; no USDC delta → `RECEIPT_COPY.notSettled`.
- **Reuse potential:** low.
- **Technical notes:** `explorerTxUrl` (`lib/explorer.ts`); status labels `LEG_STATUS_MARKS`: `PENDING` Confirming, `CONFIRMED` Confirmed, `SHORT` Short, `UNMATCHED` Not matched, `DUPLICATE` Paid twice, `FAILED` Failed.

### P03-S4 — Keep and share

- **Purpose:** let the holder keep or pass on the proof.
- **Responsibilities:** copy the receipt link; print.
- **Data requirements:** none (the page URL).
- **Interaction model:** copy; print.
- **Device needs:** native share on phones where available is a build-time option; copy always works.
- **Accessibility requirements:** copy result announced (`RECEIPT_COPY.linkCopied`, `copyFailed`).
- **Loading states:** none.
- **Error states:** clipboard refused → `RECEIPT_COPY.copyFailed`.
- **Empty states:** none.
- **Reuse potential:** copy behaviour shared with P01-S5.
- **Technical notes:** print output includes the attribution (X-S1) and the full signatures.

### P03-S5 — Not-yet-paid routing

- **Purpose:** tell a visitor to a receipt that isn't a paid receipt what the bill's state is and where to go.
- **Responsibilities:** for `OPEN`, state not paid yet and route to P02; for `PARTIAL`, state received and remaining and route to P02 to pay the rest; for `UNMATCHED`, state verification failed (no receipt of payment); for `EXPIRED` and `CANCELLED`, state the bill can't be paid.
- **Data requirements:** `GET /api/receipts/{id}` (`status`, `usdcTargetMinor`, `usdcReceivedMinor`).
- **Interaction model:** read; go to the checkout when payable.
- **Device needs:** none specific.
- **Accessibility requirements:** the state is the page's main heading text.
- **Loading states:** server-rendered.
- **Error states:** none beyond the page.
- **Empty states:** none.
- **Reuse potential:** the status-to-message mapping shared with P02-S2.
- **Technical notes:** remaining computed by `remainingMinor` (`lib/receipt/remaining.ts`) from the two backend amounts for display only; `V-BR18`.

---

## 4. P04 Wallet preview

### P04-S1 — Address entry

- **Purpose:** take a mainnet address to preview, or offer a sample.
- **Responsibilities:** accept a pasted address; validate it as a Solana address before any request; offer the sample wallet; keep the address in the URL.
- **Data requirements:** none until submit; `PREVIEW_SAMPLE_ADDRESS`.
- **Interaction model:** paste or type → preview; or use the sample; the URL updates (`?address=`).
- **Device needs:** paste is the main path on phones.
- **Accessibility requirements:** labelled input (`PREVIEW_COPY.label`) with a description stating read-only (`PREVIEW_COPY.body`); invalid address error linked to the input.
- **Loading states:** busy while P04-S2 scans.
- **Error states:** invalid address → `PREVIEW_COPY.invalid` (client check via `isSolanaAddress`, `lib/pay/address.ts`); server `422` → same.
- **Empty states:** nothing entered → sample offered.
- **Reuse potential:** reused on P02 for the preview job.
- **Technical notes:** never connects a wallet; never signs.

### P04-S2 — Holdings

- **Purpose:** show what a mainnet wallet holds, priced, with each token's safety level.
- **Responsibilities:** run the preview scan; state each token's symbol, balance, value and safety level in the server's order; state the total value; state how many tokens were excluded for having no price; state when scanned and the source.
- **Data requirements:** `POST /api/preview/scan` with `address` → `tokens[]`, `excluded[]`, `totalValueUsdMicro`, `scannedAt`, `source`.
- **Interaction model:** read; open a token's safety detail (P02-S5).
- **Device needs:** long lists on desktop; on phone the same data stays reachable without horizontal scrolling.
- **Accessibility requirements:** a table with caption (`PREVIEW_COPY.caption`) and `<th scope="col">` column labels (`PREVIEW_COPY.columns`), or an equivalent structured list on narrow widths; the read-only status stated in text (`PREVIEW_COPY.readOnly`).
- **Loading states:** scanning, naming the address being read.
- **Error states:** `PREVIEW_COPY.error` with retry; E-RPC_UNAVAILABLE, E-PRICE_UNAVAILABLE → retry; E-RATE_LIMITED → wait.
- **Empty states:** no priced tokens → `PREVIEW_COPY.empty`; unpriced count → `PREVIEW_COPY.unpricedCount`.
- **Reuse potential:** the per-token statement is shared with P02-S4.
- **Technical notes:** `use-preview-scan`; server order is the default (`V-BR1`), and the user may re-sort the table by column (descending, ascending, back to server order; owner rows 84, 91); each `SafetyLevel` uses `SAFETY_LABEL`, and a token not yet checked uses `SAFETY_STATE_LABEL.unchecked`.

### P04-S3 — Safety checks

- **Purpose:** fetch safety results for the previewed tokens without exceeding the rate limit.
- **Responsibilities:** check the 10 most valuable tokens automatically (`PREVIEW_SAFETY_AUTO_COUNT`), two at a time (`PREVIEW_SAFETY_CONCURRENCY`); check the next 10 on request; retry a single failed check; state progress.
- **Data requirements:** `GET /api/tokens/{mint}/safety` per token.
- **Interaction model:** automatic, then on request (`PREVIEW_COPY.checkNext`), per-token retry (`PREVIEW_COPY.retryCheck`).
- **Device needs:** none specific.
- **Accessibility requirements:** progress announced politely in batches, not per token (`PREVIEW_COPY.checked`).
- **Loading states:** per token: unchecked, checking, done, failed (`SAFETY_STATE_LABEL`).
- **Error states:** per-token failure → that token alone offers retry; `429` → the queue pauses until `retryAfter`.
- **Empty states:** all tokens checked → no further check offered.
- **Reuse potential:** queue logic is generic (`lib/pay/safety-queue.ts`).
- **Technical notes:** `use-preview-safety`; `requestedMints`, `runnableMints`.

### P04-S4 — Plan trial

- **Purpose:** show how the previewed wallet would pay a bill of a chosen fiat amount.
- **Responsibilities:** take a currency and amount; request a preview plan; state payable or short and the legs (P02-S6 statement, read-only).
- **Data requirements:** `POST /api/preview/plan` with `address`, `fiatCurrency`, `fiatMinor`, `sponsored?`; `GET /api/fx` for currencies and limits.
- **Interaction model:** enter an amount → try; changing the amount invalidates the previous result.
- **Device needs:** numeric entry on phones.
- **Accessibility requirements:** as P01-S3 for the amount; the outcome announced.
- **Loading states:** `PAY_COPY.planning`.
- **Error states:** E-VALIDATION / `422` → amount error; E-RATE_LIMITED (plan throttle) → wait; E-RPC_UNAVAILABLE, E-ROUTING_UNAVAILABLE, E-PRICE_UNAVAILABLE → retry.
- **Empty states:** no amount → nothing requested.
- **Reuse potential:** P01-S3 amount behaviour, P02-S6 plan statement.
- **Technical notes:** `use-plan` preview variant; nothing is quoted or signed.

---

## 5. P05 Sign in

### P05-S1 — Sign-in

- **Purpose:** authenticate with email and password.
- **Responsibilities:** take credentials; submit through the session handler; return to `next` when internal; offer registration.
- **Data requirements:** `POST /api/session` (R1) → `POST /api/auth/login`.
- **Interaction model:** enter → submit (Enter key submits); repeat submits ignored while busy.
- **Device needs:** password managers and autofill (`SIGN_IN_FIELDS` autocomplete values).
- **Accessibility requirements:** labelled inputs; errors linked to inputs and summarised; a password visibility toggle, if built, keeps its state announced.
- **Loading states:** signing in.
- **Error states:** `401` → `INVALID_CREDENTIALS` (never says which input); `EMAIL_REQUIRED`, `PASSWORD_REQUIRED`; throttled → wait for `Retry-After`; network failure → retry.
- **Empty states:** none.
- **Reuse potential:** low.
- **Technical notes:** `lib/actions/sign-in.ts`, `use-login`; `safe-next` keeps redirects internal.

## 6. P06 Register

### P06-S1 — Registration

- **Purpose:** create an account and sign in.
- **Responsibilities:** take full name, email, password and optional phone; validate password length; submit; sign in.
- **Data requirements:** `POST /api/register` (R2) → `POST /api/auth/register` (`RegisterDto`).
- **Interaction model:** enter → submit.
- **Device needs:** autofill for new passwords; phone keyboard for the phone number.
- **Accessibility requirements:** as P05-S1; the password rule (8–72 characters, `V-BR21`) is the input's description before any error.
- **Loading states:** creating.
- **Error states:** `409` → account exists, offer sign-in; password length; `SESSION_UNAVAILABLE` → created, sign in manually.
- **Empty states:** none.
- **Reuse potential:** low.
- **Technical notes:** `use-register`; schema composes the generated `RegisterDto` schema.

---

## 7. P08 Profile and settings

### P08-S1 — Profile details

- **Purpose:** let the account holder review and change their profile.
- **Responsibilities:** state the current values; accept changes to full name, email, phone and bio; save; protect unsaved changes.
- **Data requirements:** `GET /api/users/me`; `PATCH /api/users/{id}` (own id) via `lib/actions/update-profile.ts`.
- **Interaction model:** edit → save; leaving with unsaved changes asks to confirm.
- **Device needs:** autofill; editing on a phone.
- **Accessibility requirements:** labelled inputs (`PROFILE_FIELDS`); optional ones marked as optional in text; save result announced.
- **Loading states:** saving.
- **Error states:** `409` email taken; `403` `OWN_PROFILE_ONLY`; session expired → `SIGNED_OUT_MESSAGE` and P05 with `next`.
- **Empty states:** unset phone or bio stated as not set.
- **Reuse potential:** P10-S1 reads the same profile shape.
- **Technical notes:** `use-update-profile`; never sends `role` or `status` (`ADMIN_ONLY_FIELDS`).

### P08-S2 — Password

- **Purpose:** let the account holder change their password with their current one.
- **Responsibilities:** take current, new and confirmation; check new and confirmation match and length; submit.
- **Data requirements:** **No endpoint** — `POST /api/users/me/password` (Phase 1 A4) via `lib/actions/change-password.ts`.
- **Interaction model:** enter → submit; the holder stays signed in.
- **Device needs:** password manager generation for the new password.
- **Accessibility requirements:** labelled inputs (`PASSWORD_FIELDS`); the rule is the description.
- **Loading states:** saving.
- **Error states:** until the endpoint exists the action reports `PASSWORD_UNAVAILABLE`; mismatch; wrong current password (when the endpoint lands).
- **Empty states:** none.
- **Reuse potential:** low.
- **Technical notes:** `use-change-password`; never falls back to `PATCH /api/users/{id}` without the current password.

### P08-S3 — Appearance

- **Purpose:** let the holder choose light, dark or follow-device theme.
- **Responsibilities:** read and store the preference locally; apply it without a flash on reload.
- **Data requirements:** none from the API; `THEMES`, `DEFAULT_THEME`, `THEME_STORAGE_KEY` (`lib/theme/constants.ts`).
- **Interaction model:** single choice among three; applies at once.
- **Device needs:** follows the device setting by default.
- **Accessibility requirements:** a labelled single-select group (`APPEARANCE_SECTION`); the current choice exposed as checked.
- **Loading states:** none.
- **Error states:** storage unavailable → the choice applies for the session only.
- **Empty states:** none.
- **Reuse potential:** the preference applies on every page.
- **Technical notes:** `lib/theme/script.ts` applies it before paint; what each theme looks like is decided at build time.

### P08-S4 — Session

- **Purpose:** let the holder sign out.
- **Responsibilities:** end the frontend session and return to P01.
- **Data requirements:** `DELETE /api/session` (R1); no backend revoke (Phase 1 A7).
- **Interaction model:** sign out → P01, announced.
- **Device needs:** none specific.
- **Accessibility requirements:** the action is named `SIGN_OUT_LABEL`.
- **Loading states:** signing out.
- **Error states:** failure → the cookie is cleared client-side anyway and the holder is told.
- **Empty states:** none.
- **Reuse potential:** available on every account-tier page.
- **Technical notes:** `lib/actions/sign-out.ts`, `use-logout`.

---

## 8. P09 Users

### P09-S1 — User list

- **Purpose:** let an admin see every user, page by page, and open one.
- **Responsibilities:** read a page of users (`limit`, `offset`); state each user's name, email, role, status and when they joined; move to the next or previous page; open P10.
- **Data requirements:** `GET /api/users?limit=&offset=` → `UserResponseDto[]`.
- **Interaction model:** page forward and back (URL `?offset=&limit=`); open a user.
- **Device needs:** desktop main; on phone every user and every action remain reachable.
- **Accessibility requirements:** a table with caption and `<th scope="col">` column labels, or an equivalent structured list; page changes announced; the current page range stated in text.
- **Loading states:** previous page kept until the next arrives.
- **Error states:** `403` → P12; unreachable → P13.
- **Empty states:** past the end → back to the start; no users → stated.
- **Reuse potential:** the role and status labels shared with P10.
- **Technical notes:** with no total count, the last page is a page shorter than `limit` (`DEFAULT_PAGE_SIZE` 20, `MAX_PAGE_SIZE` 100). Roles `ADMIN`, `USER`; statuses `ACTIVE`, `PENDING`, `SUSPENDED`, each with a plain-word label.

### P09-S2 — Create user

- **Purpose:** let an admin create a user.
- **Responsibilities:** take full name, email, password, role (default `USER`), optional phone and bio; submit; refresh the list.
- **Data requirements:** `POST /api/users` (`CreateUserDto`) via `lib/actions/create-user.ts`.
- **Interaction model:** open → enter → create → success announced → list refreshed.
- **Device needs:** none specific.
- **Accessibility requirements:** focus moves into the creation step and returns on finish; errors linked to inputs.
- **Loading states:** creating.
- **Error states:** `409` email exists; validation; `403`.
- **Empty states:** none.
- **Reuse potential:** low.
- **Technical notes:** `use-create-user`.

### P09-S3 — Find and narrow

- **Purpose:** let an admin find a user by name or email and narrow by role or status.
- **Responsibilities:** specified behaviour once the endpoint exists: a debounced query in the URL; role and status narrowing in the URL; results from the server.
- **Data requirements:** **No endpoint** — `GET /api/users` accepts only `limit` and `offset` (Phase 3 IA-A3).
- **Interaction model:** type → results update after the debounce; clear returns to all users.
- **Device needs:** none specific.
- **Accessibility requirements:** a labelled search landmark; result count announced.
- **Loading states:** searching.
- **Error states:** as P09-S1.
- **Empty states:** no matches → stated with a way to clear.
- **Reuse potential:** `use-debounced-search`.
- **Technical notes:** not present until the backend change lands (Phase 8 status: Specified); filtering one fetched page client-side is never presented as searching all users.

---

## 9. P10 User detail

### P10-S1 — User record

- **Purpose:** let an admin read one user's full record.
- **Responsibilities:** state name, email, phone, bio, role, status, created, updated and last active.
- **Data requirements:** `GET /api/users/{id}`.
- **Interaction model:** read; back to P09 keeping the offset.
- **Device needs:** none specific.
- **Accessibility requirements:** description list; times with machine-readable `datetime`.
- **Loading states:** server-rendered.
- **Error states:** `404` → P12; `403` → P12.
- **Empty states:** unset optional values stated as not set.
- **Reuse potential:** shape shared with P08-S1.
- **Technical notes:** `lib/utils/date-formatter.ts` for display.

### P10-S2 — Role and status

- **Purpose:** let an admin change a user's role or account status.
- **Responsibilities:** offer `ADMIN` / `USER` and `ACTIVE` / `PENDING` / `SUSPENDED`; save each change; state the outcome.
- **Data requirements:** `PATCH /api/users/{id}` with `role` and/or `status`.
- **Interaction model:** choose → save; demoting or suspending oneself asks for confirmation.
- **Device needs:** none specific.
- **Accessibility requirements:** labelled single-select groups; outcome announced.
- **Loading states:** saving.
- **Error states:** `403`; `404`; `409`.
- **Empty states:** none.
- **Reuse potential:** low.
- **Technical notes:** a Server Action that revalidates P09 and P10.

### P10-S3 — Delete user

- **Purpose:** let an admin delete another user.
- **Responsibilities:** require a confirmation step naming the user; delete; return to P09 and announce it; withhold the action for the admin's own id.
- **Data requirements:** `DELETE /api/users/{id}`.
- **Interaction model:** request → confirm by naming → deleted → P09.
- **Device needs:** deliberate on touch and keyboard alike.
- **Accessibility requirements:** the confirmation step traps and restores focus; the destructive consequence stated in text.
- **Loading states:** deleting.
- **Error states:** `CANNOT_REMOVE_SELF` (race); `404` already gone → back to P09; `403`.
- **Empty states:** none.
- **Reuse potential:** low.
- **Technical notes:** revalidates P09.

---

## 10. P11 Sign-up stats

### P11-S1 — Period

- **Purpose:** let an admin choose the period the stats cover.
- **Responsibilities:** offer `day`, `month`, `year`; keep the choice in the URL.
- **Data requirements:** none directly; drives P11-S2 and P11-S3.
- **Interaction model:** single choice; the page re-renders for the period.
- **Device needs:** none specific.
- **Accessibility requirements:** labelled single-select group; current choice exposed.
- **Loading states:** previous data kept until the next arrives.
- **Error states:** an unknown period in the URL → `day`.
- **Empty states:** none.
- **Reuse potential:** low.
- **Technical notes:** `Period` values from the contract.

### P11-S2 — Period total

- **Purpose:** state how many users signed up in the current period.
- **Responsibilities:** read and state the total with its period start and end.
- **Data requirements:** `GET /api/stats/users/total?period=&date=` (`period`, `start`, `end`, `total`).
- **Interaction model:** read.
- **Device needs:** none specific.
- **Accessibility requirements:** the number and its period are one text statement.
- **Loading states:** server-rendered per period.
- **Error states:** `403` → P12; unreachable → P13.
- **Empty states:** 0 is a value, stated as zero sign-ups.
- **Reuse potential:** low.
- **Technical notes:** none.

### P11-S3 — Trend

- **Purpose:** state how sign-ups changed over the last 7 days, 12 months or 5 years.
- **Responsibilities:** read the series; present it so it can be read as numbers on any device, with a graphical form optional at build time.
- **Data requirements:** `GET /api/stats/users/series?period=` (`points[]` with `key`, `value`).
- **Interaction model:** read.
- **Device needs:** readable as numbers on a phone.
- **Accessibility requirements:** always available as a data table with caption; any graphic has a text summary of the trend.
- **Loading states:** server-rendered per period.
- **Error states:** as P11-S2.
- **Empty states:** all zeros → stated in words.
- **Reuse potential:** low.
- **Technical notes:** any chart library goes through `stackcraft` (Library Selection Policy).

---

## 11. P12 and P13

### P12-S1 — Not-found recovery

- **Purpose:** tell the visitor nothing is at this address and get them somewhere useful.
- **Responsibilities:** state what was not found (generic, or a bill with `BILL_NOT_FOUND`); offer home.
- **Data requirements:** none.
- **Interaction model:** go home.
- **Device needs:** none specific.
- **Accessibility requirements:** the state is the page's main heading text; document title names it.
- **Loading states:** none.
- **Error states:** none.
- **Empty states:** none.
- **Reuse potential:** used by every `notFound()` call.
- **Technical notes:** `NOT_FOUND_TITLE`, `NOT_FOUND_BODY`, `HOME_LABEL`; HTTP 404.

### P13-S1 — Error recovery

- **Purpose:** tell the visitor the page hit an error and let them retry or leave.
- **Responsibilities:** state the error without technical detail; retry the segment; offer home.
- **Data requirements:** none.
- **Interaction model:** retry; go home.
- **Device needs:** none specific.
- **Accessibility requirements:** the error is announced assertively on arrival; focus moves to the error statement.
- **Loading states:** retrying.
- **Error states:** retry fails → the same state, announced again.
- **Empty states:** none.
- **Reuse potential:** every segment boundary.
- **Technical notes:** `ERROR_TITLE`, `ERROR_BODY`, `RETRY_LABEL`, `HOME_LABEL`; the digest is logged, never shown.

---

## 12. Cross-cutting

### X-S1 — Data attribution

- **Purpose:** credit CoinGecko and GeckoTerminal wherever their data appears (`V-BR17`).
- **Responsibilities:** accompany every price, FX rate, wallet value and safety result with the required credit and its link; use the real Brand Kit logo for the current theme.
- **Data requirements:** `source` from `GET /api/fx`, scan, preview, plan and safety responses decides which credit applies; constants `COINGECKO_ATTRIBUTION`, `GECKOTERMINAL_ATTRIBUTION`, `COINGECKO_API_URL`, `GECKOTERMINAL_URL`, `ATTRIBUTION_LOGOS`.
- **Interaction model:** the credit links to the provider (new tab).
- **Device needs:** present on every device, including print.
- **Accessibility requirements:** logo text alternative from `ATTRIBUTION_LOGOS.*.alt`; the link states it opens a new tab.
- **Loading states:** present as soon as the data it credits is present.
- **Error states:** none.
- **Empty states:** absent when no market data is present.
- **Reuse potential:** P01-S4, P02-S4, P02-S5, P02-S6, P02-S7, P03-S2, P04-S2, P04-S3, P04-S4.
- **Technical notes:** required by `TEAM_BRIEFING.md` §3; how it looks is decided at build time.

### X-S2 — Connection status

- **Purpose:** tell the user when the browser goes offline and when it is back.
- **Responsibilities:** detect offline; hold mutations and say so; on reconnect, confirm for `ONLINE_NOTICE_MS`; never retry a payment automatically.
- **Data requirements:** none; `lib/network.ts` (`subscribeOnline`, `readOnline`).
- **Interaction model:** passive.
- **Device needs:** matters most on phones.
- **Accessibility requirements:** offline announced assertively, back online politely.
- **Loading states:** none.
- **Error states:** none.
- **Empty states:** online → nothing stated.
- **Reuse potential:** P01, P02, P04.
- **Technical notes:** `useSyncExternalStore` over `lib/network.ts`.

### X-S3 — Live announcements

- **Purpose:** make every state change perceivable to assistive technology.
- **Responsibilities:** provide one polite and one assertive live region per document; accept announcements from any section.
- **Data requirements:** none; `lib/announce.ts` (`announce`, `subscribeAnnouncements`, `readAnnouncement`), `ANNOUNCE_POLITENESS`.
- **Interaction model:** passive.
- **Device needs:** none.
- **Accessibility requirements:** regions exist in the document before any announcement; the same message is not repeated within a second; payment outcomes and errors assertive, progress polite.
- **Loading states:** none.
- **Error states:** none.
- **Empty states:** silent.
- **Reuse potential:** every page.
- **Technical notes:** mounted once in the root layout.

---

## 13. State coverage matrix

| Value | Handled in |
| --- | --- |
| `IntentStatus.OPEN` | P02-S2, P03-S5 |
| `IntentStatus.PARTIAL` | P02-S2, P02-S8, P03-S5 |
| `IntentStatus.PAID` | P02-S2, P03-S1 |
| `IntentStatus.UNMATCHED` | P02-S2, P03-S5 |
| `IntentStatus.EXPIRED` | P02-S2, P03-S5 |
| `IntentStatus.CANCELLED` | P02-S2, P03-S5 |
| `PaymentStatus.PENDING` / `CONFIRMED` / `SHORT` / `UNMATCHED` / `DUPLICATE` / `FAILED` | P02-S2, P03-S3 |
| `SafetyLevel.SAFE` / `CAUTION` / `RISKY` / `UNKNOWN` | P02-S4, P02-S5, P04-S2 |
| Safety reasons `HONEYPOT`, `MINT_AUTHORITY`, `FREEZE_AUTHORITY`, `TOP_HOLDERS`, `LOW_SCORE`, `LOW_LIQUIDITY`, `VOLATILE`, `NO_DATA` | P02-S5 |
| Excluded reasons `NO_PRICE`, `NO_ROUTE`, `NOT_ON_NETWORK`, `NEEDS_SOL_FOR_FEES` | P02-S4 |
| `UserRole` `ADMIN`, `USER` | P09-S1, P10-S2 |
| `UserAccountStatus` `ACTIVE`, `PENDING`, `SUSPENDED` | P09-S1, P10-S2 |
| `Period` `day`, `month`, `year` | P11-S1 |

## 14. Assumptions

| ID | Assumption | Type |
| --- | --- | --- |
| SB-A1 | P02-S9 renders the Blink from `GET /api/actions/pay/{id}` metadata on AnyPay's own page, because dial.to is paused (`V-C7`) | Design decision |
| SB-A2 | P09-S3 is specified but inactive until `GET /api/users` gains search and filters (IA-A3) | **No endpoint** |
| SB-A3 | P08-S2 depends on `POST /api/users/me/password` (Phase 1 A4) | **No endpoint** |
| SB-A4 | P03-S5's remaining amount is a display subtraction of two backend amounts (`remainingMinor`), not a payment decision | Design decision |
