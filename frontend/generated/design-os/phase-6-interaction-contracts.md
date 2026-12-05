# Phase 6 — Interaction Contracts

*AnyPay Design OS · v1.0 · 5 Dec 2026 · Prev: [Phase 5](phase-5-section-blueprints.md) · Next: [Phase 7](phase-7-frontend-architecture.md)*

Behaviour of every interactive element in the [Phase 5](phase-5-section-blueprints.md) sections. Contracts name element *types* because their job is behaviour; they never say how or where anything appears. Primitives come from `components/ui` (Base UI); Radix and React Aria are banned by lint.

Field key: **In** inputs · **States** · **A11y** accessibility · **Keys** keyboard · **ARIA** · **Pattern** interaction pattern · **Valid** validation · **Load** loading · **Err** error · **Copy** content rules · **Do / Don't** · **Deps** dependencies.

---

## Money & identity inputs

### IC-01 — Fiat amount input (G1)
- **Purpose:** capture an amount in a currency's minor units without floats.
- **In:** text; currency (for minor-unit precision and symbol).
- **States:** empty, typing, valid, invalid, disabled.
- **A11y / ARIA:** `inputmode="decimal"`; label names the currency; error via `aria-describedby` + `aria-invalid`.
- **Keys:** standard text editing; Enter submits the form.
- **Pattern:** accepts locale grouping and one decimal separator; normalises to an integer minor-unit string on blur.
- **Valid:** > 0; ≤ the configured ceiling per currency; decimals ≤ the currency's minor units (NGN 2, USD 2, EUR 2, GBP 2).
- **Load:** n/a. **Err:** "Enter an amount between ₦100 and ₦5,000,000" (range from constants).
- **Copy:** amounts always with symbol.
- **Do:** keep the raw string; convert once in `lib/money/`. **Don't:** `parseFloat`, or reformat while the user is typing.
- **Deps:** `lib/money/parse.ts`, contract schema.

### IC-02 — Currency selector (G1)
- **Purpose:** choose NGN, USD, EUR or GBP.
- **In:** currency enum from the contract.
- **States:** closed, open, selected, disabled.
- **A11y / ARIA / Keys:** Base UI Select semantics; arrows move, Enter selects, Esc closes, type-ahead by code.
- **Pattern:** default = last used (localStorage) or vendor default (G3); changing currency keeps the typed digits and re-validates.
- **Copy:** code and name ("NGN — Nigerian naira").
- **Don't:** hardcode the list; read the enum.
- **Deps:** IC-01.

### IC-03 — Wallet address input (G1)
- **Purpose:** capture a Solana public key.
- **In:** text; optional connected wallet to fill from.
- **States:** empty, filled-from-wallet, valid, invalid.
- **A11y:** full address available to screen readers; `spellcheck=false`, `autocapitalize=off`.
- **Pattern:** paste-first; "use my connected wallet" fills it; trims whitespace.
- **Valid:** base58, decodes to 32 bytes (client, advisory); server also rejects token mints and system addresses.
- **Err:** "That doesn't look like a Solana wallet address."
- **Don't:** silently "fix" an address.
- **Deps:** `@solana/web3.js` `PublicKey`.

### IC-04 — Create invoice submit (G1)
- **Purpose:** create an idempotent intent.
- **In:** validated form values; idempotency key (UUID per form instance).
- **States:** idle, submitting, success, error.
- **A11y:** busy state exposed (`aria-busy`); outcome announced; focus moves to share outputs.
- **Keys:** Enter in any field.
- **Pattern:** double-submit returns the same intent; after success the form is locked until "new invoice".
- **Err:** maps envelope codes: `VALIDATION`, `FX_UNAVAILABLE`, `RATE_LIMITED`.
- **Deps:** `POST /api/invoices` with `Idempotency-Key` header.

### IC-05 — Share actions (G1)
- **Purpose:** copy link, native share, show QR, copy Blink URL.
- **States:** idle, copied (2 s), share-sheet open, unsupported.
- **A11y:** copy result announced politely; QR has a text alternative.
- **Keys:** Enter/Space activate.
- **Pattern:** native share only where `navigator.share` exists; clipboard fallback to selecting text.
- **Copy:** "Copied" for 2 s (duration constant).
- **Deps:** URL builders.

### IC-31 — Network mode toggle (G1)
- **Purpose:** choose Test mode (devnet, default) or Live (mainnet) for a new invoice.
- **States:** test, live.
- **A11y / ARIA:** switch or radio group with explicit labels; live selection requires confirmation copy ("Real money will move").
- **Pattern:** default Test; live may be disabled by server config (`LIVE_ENABLED`).
- **Don't:** let network change after creation.

---

## Wallet

### IC-06 — Wallet connect (G1)
- **Purpose:** connect, switch or disconnect a wallet.
- **In:** wallet-adapter wallets (Wallet Standard).
- **States:** disconnected, choosing, connecting, connected, error, no-wallet.
- **A11y / ARIA:** chooser is a dialog with labelled options; focus trapped and returned.
- **Keys:** Tab/arrow through wallets, Enter selects, Esc cancels.
- **Pattern:** auto-reconnect last wallet; on mobile without an injected provider, offer deep links into Phantom/Solflare with the current URL.
- **Err:** "Connection was cancelled" (rejection is not an error tone); no wallet → install guidance.
- **Do:** show the connected address shortened with copy. **Don't:** request connection on page load.
- **Deps:** `@solana/wallet-adapter-react(-ui)`.

### IC-21 — Sign-in message signature (G3)
- **Purpose:** sign the server's sign-in message.
- **States:** requesting message, awaiting signature, verifying, done, error.
- **A11y:** each state announced; the message text is readable before signing.
- **Pattern:** message includes domain, purpose, nonce, issued-at, expiry; single-use.
- **Err:** wallet lacks `signMessage`; rejected; expired → new message.
- **Don't:** compose the message client-side.
- **Deps:** `POST /api/vendor-auth/nonce`, `/verify`.

---

## Checkout

### IC-07 — Token option selector (G1, G2)
- **Purpose:** choose which token pays.
- **In:** server-ranked options `{ mint, symbol, name, logo?, balance, valueUsd, covers, safety, reasons[], premiumBps? }`.
- **States:** loading, ready, item-selected, item-detail-pending, empty.
- **A11y / ARIA:** radio-group; each option's accessible name includes symbol, balance, safety in words and premium in words.
- **Keys:** arrows move, Space selects, Tab leaves the group.
- **Pattern:** suggested option pre-focused, not pre-selected; RISKY requires IC-08.
- **Load:** options first, per-item safety/premium resolve progressively (`aria-busy` per item).
- **Err:** scan failed → IC-32.
- **Copy:** "Safe to pay with" / "May cost more" / "Risky" / "Can't check"; premium "about 3 % more than the bill".
- **Do:** keep server order. **Don't:** show tokens without price or route as selectable.
- **Deps:** `POST /api/pay/{id}/scan`.

### IC-08 — Risky-token acknowledgement (G1)
- **Purpose:** informed consent before using a RISKY token.
- **States:** unacknowledged, acknowledged.
- **A11y:** checkbox with the reasons in its description.
- **Pattern:** resets when the selection changes.
- **Copy:** states the specific reasons ("The creator can still mint more of this token").

### IC-09 — Safety detail disclosure (G1)
- **Purpose:** explain a token's safety level.
- **States:** collapsed, expanding (fetching), expanded, error.
- **A11y / ARIA:** disclosure with `aria-expanded`, `aria-controls`.
- **Keys:** Enter/Space toggle.
- **Pattern:** fetch on first expand for tokens beyond the top 8; cached 10 min.
- **Copy:** each rule in plain words with the measured value ("Top 10 holders own 72 %").

### IC-10 — Quote countdown (G1)
- **Purpose:** communicate the time remaining on the lock.
- **In:** `expiresAt`, server clock offset.
- **States:** running, warning (≤ 10 s), expired.
- **A11y / ARIA:** `role="timer"` with `aria-live="off"`; separate polite announcements at 30 s, 10 s, expired.
- **Pattern:** visual tick each second; never resets client-side.
- **Don't:** extend time locally.

### IC-11 — Sign & pay (G1)
- **Purpose:** hand the prepared transaction to the wallet and submit.
- **In:** base64 transaction; quote validity.
- **States:** ready, disabled (expired / unacknowledged risk / insufficient balance), awaiting signature, submitting, submitted.
- **A11y:** disabled reason exposed via `aria-describedby`; busy states announced.
- **Keys:** Enter/Space.
- **Pattern:** `wallet.signTransaction` only; the signed transaction goes to `POST /api/pay/{id}/payments { quoteId, signedTransaction }`, where the server rejects it if the quote expired (INV-2) and otherwise broadcasts via its own RPC; one click → one signature. The browser never holds an RPC key (BR-10).
- **Err:** rejected → back to ready if still valid; blockhash expired → IC-12; simulation failure → plain reason.
- **Copy:** label includes amount and token ("Pay 1,203,551 BONK").
- **Do:** guard against double-activation. **Don't:** submit after `expiresAt − 3 s`.

### IC-12 — Quote refresh (G1)
- **Purpose:** replace an expired or failed quote.
- **States:** available, refreshing, refreshed (with delta).
- **Pattern:** states whether the amount went up or down and by how much.
- **Deps:** `POST /api/pay/{id}/quotes`.

### IC-13 — Payment status tracker (G1)
- **Purpose:** follow verification.
- **States:** confirming, verified, partial, unmatched, failed, timed-out.
- **A11y:** each transition announced (polite; assertive for failure); focus moves to the outcome heading.
- **Pattern:** poll 2 s → backoff to 10 s, stop on terminal; on verified, navigate to P-03.
- **Deps:** `GET /api/pay/{id}/status`.

### IC-14 — Top-up continue (G2)
- **Purpose:** start paying the remainder with another token.
- **Pattern:** restarts IC-07 for the remainder; previous payments stay visible.

### IC-15 — Mainnet preview submit (G1)
- **Purpose:** scan any mainnet address read-only.
- **In:** address or "use sample".
- **States:** idle, scanning, results, empty, error.
- **Valid:** IC-03 rules.
- **Copy:** "Preview only — nothing will be signed."
- **Deps:** `POST /api/preview/scan`.

---

## Proof

### IC-16 — Copy value (G1)
- **Purpose:** copy signature, address or reference.
- **Pattern / A11y:** as IC-05 copy behaviour; accessible name says what is copied.

### IC-17 — Explorer link (G1)
- **Purpose:** open the transaction on Solscan for the right network.
- **A11y:** link text says "View on Solscan" + "opens in a new tab".
- **Don't:** build URLs inline; use the constant builder.

### IC-18 — Portable receipt export (G5)
- **Purpose:** copy or download the signed receipt token.
- **States:** idle, copied, downloaded.

### IC-20 — Receipt verifier submit (G5)
- **Purpose:** verify a receipt token or URL.
- **States:** idle, checking-signature, checking-chain, result (per check), error.
- **A11y:** results as a list; each check's outcome in words.

---

## Pay links

### IC-19 — Pay link continue (G3)
- **Purpose:** create an intent from a link (with amount for open links).
- **Pattern:** idempotency key stored in `sessionStorage` per slug.
- **Err:** paused/archived; amount out of range.

### IC-26 — Link state change (G3)
- **Purpose:** pause, resume or archive.
- **States:** active, paused, archived (terminal).
- **Pattern:** archive asks for confirmation; pause/resume don't.
- **A11y:** confirmation dialog with focus management.

### IC-27 — Link editor save (G3)
- **Purpose:** create or update a link.
- **Valid:** label 1–60 chars; slug `[a-z0-9-]{3,40}`, unique; amount per IC-01 when fixed.
- **Err:** slug taken → server suggestion.

---

## Vendor workspace

### IC-22 — Ledger filters (G3)
- **Purpose:** narrow invoices.
- **In:** status (multi), network, period, link.
- **Pattern:** each change updates URL params and resets the cursor; result count announced.
- **Keys:** standard for each control type.

### IC-23 — Pagination & period picker (G3, G4)
- **Purpose:** move through results; choose a period.
- **Pattern:** cursor-based "load more" for the ledger; period presets (today, 7 d, 30 d, month) + custom range.
- **A11y:** new items announced with count; focus stays on the trigger.

### IC-24 — Refund (G4)
- **Purpose:** return USDC to the payer.
- **In:** receipt; amount ≤ refundable.
- **States:** idle, preparing, awaiting signature, confirming, refunded, error.
- **Valid:** 0 < amount ≤ refundable (INV-10).
- **Pattern:** confirmation states amount and destination; vendor signs.
- **Err:** exceeds refundable; insufficient balance; rejected.

### IC-25 — Cancel invoice (G3)
- **Purpose:** stop an unpaid invoice from being paid.
- **Pattern:** confirmation required; refused once any payment is confirmed.

### IC-28 — Split rule editor (G4)
- **Purpose:** edit recipients and shares.
- **In:** rows of (wallet, bps).
- **Valid:** each wallet valid and distinct; each share 1–9 999 bps; Σ ≤ 10 000 (remainder to vendor); ≤ recipient cap (constant).
- **A11y:** running total announced on change; row add/remove announced.

### IC-29 — Statement download (G4)
- **Purpose:** export CSV.
- **States:** idle, generating, downloaded, error.

### IC-30 — Cash-out start (G4)
- **Purpose:** begin an off-ramp order.
- **States:** unavailable, quoting, ready, submitted, tracking.
- **Copy:** indicative amounts are labelled indicative.

---

## System

### IC-32 — Outage retry (G1)
- **Purpose:** retry after an external-data failure.
- **In:** error code, `retryAfter`.
- **States:** waiting (countdown to `retryAfter`), ready, retrying.
- **Pattern:** disabled until `retryAfter`; never auto-retries in a tight loop.
- **Copy:** what failed, in plain words, and when to try again.

---

## Count

32 contracts (IC-01 … IC-32).
