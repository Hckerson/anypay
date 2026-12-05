# Phase 5 — Section Blueprints

*AnyPay Design OS · v1.0 · 5 Dec 2026 · Prev: [Phase 4](phase-4-page-blueprints.md) · Next: [Phase 6](phase-6-interaction-contracts.md)*

Every page from [Phase 4](phase-4-page-blueprints.md) broken into sections by the one job each does. Behaviour only; what a section looks like and where it sits is decided at build time. Sections prefixed `S-X` are shared across pages.

Field key: **Resp** responsibilities · **Data** data requirements · **Interaction** interaction model · **Device** device needs · **A11y** accessibility · **Load / Err / Empty** states · **Reuse** reuse potential · **Tech** technical notes.

---

## Shared sections

### S-X.1 — Data attribution (G1)
- **Purpose:** credit CoinGecko wherever its data drives what the user sees (BR-9).
- **Resp:** state the source; link to the CoinGecko API page; use the official brand-kit mark.
- **Data:** none dynamic; attribution wording from constants.
- **Interaction:** link opens in a new tab with a disclosed external-link label.
- **Device:** same on all.
- **A11y:** link text names the destination; mark has alt text "CoinGecko".
- **Load / Err / Empty:** always present when the governed data is present; absent when that data failed to load.
- **Reuse:** P-02 (wallet scan, token options, quote, preview), P-03 (FX and prices on the receipt).
- **Tech:** single source for wording and URL in `lib/constants.ts`.

### S-X.2 — Network disclosure (G1)
- **Purpose:** never let a user confuse test money with real money.
- **Resp:** state the invoice's network; on devnet state that no real money moves.
- **Data:** `network` from the intent.
- **Interaction:** none.
- **A11y:** text, never colour alone.
- **Reuse:** P-01 (selected mode), P-02, P-03, P-04, P-08.
- **Tech:** network label map in constants.

### S-X.3 — Data outage notice (G1)
- **Purpose:** say what's unavailable and what still works (F-19, BR-8).
- **Resp:** map backend error codes (`PRICE_UNAVAILABLE`, `ROUTE_UNAVAILABLE`, `RPC_UNAVAILABLE`, `RATE_LIMITED`) to plain messages and a retry time.
- **Data:** error envelope `code`, `retryAfter`.
- **Interaction:** retry action respects `retryAfter`.
- **A11y:** announced via a polite live region; focus not stolen.
- **Reuse:** every page that reads external data.
- **Tech:** message table in `lib/pay/constants.ts`; never renders cached prices as current.

---

## P-01 — Invoice creator

### S-01.1 — Invoice terms
- **Purpose:** capture what the buyer owes.
- **Resp:** amount in minor units; currency; optional note to the buyer; indicative USDC equivalent.
- **Data:** currency enum; FX (`GET /api/fx`, 30 s cache).
- **Interaction:** amount parsing respects the currency's minor units (NGN kobo, USD cents…); indicative USDC updates as the amount changes, debounced.
- **Device:** numeric keypad on mobile.
- **A11y:** labelled inputs; errors tied to fields with `aria-describedby`; indicative amount announced politely.
- **Load:** indicative amount pending. **Err:** out of range; FX down (indicative hidden, submit still validated server-side). **Empty:** n/a.
- **Reuse:** amount + currency logic reused by S-04.1 (open amount) and S-09.2.
- **Tech:** amount kept as integer string; parse/format in `lib/money/` (no floats); schema extends the contract's create-invoice schema.

### S-01.2 — Destination wallet
- **Purpose:** where USDC lands.
- **Resp:** accept a Solana address; (G1) offer to fill from a connected wallet; (G3) default to the vendor's wallet.
- **Data:** connected wallet public key if any.
- **Interaction:** paste or fill from wallet; validated as base58 32-byte public key on blur and on submit.
- **A11y:** full address readable; validation message specific.
- **Err:** invalid address; address is a known token mint, not a wallet (server check).
- **Reuse:** S-10.1 recipients.
- **Tech:** client check is advisory; server re-validates.

### S-01.3 — Share outputs
- **Purpose:** get the invoice into the buyer's hands.
- **Resp:** checkout link, Solana Pay QR, Blink link; copy and native share.
- **Data:** creation response URLs.
- **Interaction:** copy confirms success; native share where supported; QR encodes the Solana Pay transaction-request URL.
- **Device:** mobile prefers native share; desktop prefers QR + copy.
- **A11y:** QR has a text alternative (the URL); copy result announced.
- **Load:** n/a (appears after creation). **Err:** clipboard denied → select-all fallback.
- **Reuse:** P-08 re-share, P-09 link sharing.
- **Tech:** `qrcode.react`; URL builders in constants.

---

## P-02 — Checkout

### S-02.1 — Bill summary
- **Purpose:** tell the buyer what they are paying and to whom.
- **Resp:** vendor label (G3) or shortened destination; note; fiat amount; USDC target; invoice status.
- **Data:** `GET /api/pay/{id}`.
- **A11y:** amount read with currency name.
- **Load:** skeleton-free text placeholder announced as loading. **Err:** not found → P-13; paid → redirect P-03; cancelled/expired → explained.
- **Reuse:** P-04 link identity.
- **Tech:** Server Component.

### S-02.2 — Wallet connection
- **Purpose:** know the buyer's wallet.
- **Resp:** connect / disconnect / switch; detect no wallet; detect wrong network for devnet intents where the wallet exposes it.
- **Data:** wallet-adapter state.
- **Interaction:** connect opens the wallet chooser; Wallet Standard auto-detects Phantom/Solflare.
- **Device:** mobile: deep link into wallet in-app browser carrying the current URL.
- **A11y:** chooser keyboard navigable; connection result announced.
- **Err:** rejected; no wallet → install guidance.
- **Reuse:** P-06, P-08 (refund signing), P-01 fill-from-wallet.
- **Tech:** single `WalletProvider` at the `(public)` and `(vendor)` layouts.

### S-02.3 — Token options
- **Purpose:** show which tokens can pay, how safe they are, and (G2) what they cost.
- **Resp:** ranked list of coverable tokens; safety level and its reasons; premium (G2); excluded tokens with reasons; suggested option.
- **Data:** `POST /api/pay/{id}/scan` → `{ options[], excluded[], scannedAt }`; safety/premium for lower-ranked items fetched on expand (`GET /api/tokens/{mint}/safety`, `.../cost`).
- **Interaction:** single selection; selecting a RISKY token requires an explicit acknowledgement; expanding a token reveals why it got its safety level.
- **Device:** mobile: long lists stay scannable; desktop: same.
- **A11y:** radio-group semantics; safety conveyed in words; premium in words ("about 3 % more").
- **Load:** progressive: options first, safety/cost resolve per item with announced completion. **Err:** scan failed → S-X.3. **Empty:** nothing covers → closest balances + top-up (S-02.6).
- **Reuse:** S-02.7 preview (read-only variant).
- **Tech:** ordering is server-decided (safety, then premium, then value); client never re-ranks.

### S-02.4 — Locked quote
- **Purpose:** commit to an exact amount for 60 s.
- **Resp:** exact token amount; fiat and USDC it settles; premium/fees; time remaining; refresh on expiry; hand the transaction to the wallet.
- **Data:** `POST /api/pay/{id}/quotes` → `{ quoteId, inBaseUnits, outUsdcMinor, premiumBps, expiresAt, transaction (base64) }`.
- **Interaction:** sign is enabled only while `now < expiresAt − 3 s` (safety margin); at expiry, sign blocked and refresh offered; refresh replaces the quote and states the change.
- **A11y:** countdown announced at 30 s, 10 s and expiry only (not every second); sign control's disabled reason is programmatically exposed.
- **Load:** locking; preparing transaction. **Err:** route unavailable; quote rejected by server; insufficient balance after re-price.
- **Reuse:** Blink action uses the same backend path.
- **Tech:** time from server `expiresAt` corrected by server-clock offset from the response `Date` header.

### S-02.5 — Payment progress
- **Purpose:** carry the buyer from signature to proof.
- **Resp:** signing → submitted → confirming → verified / partial / unmatched / failed.
- **Data:** `POST /api/pay/{id}/payments` (wallet-signed transaction; the server checks expiry and broadcasts) then `GET /api/pay/{id}/status`.
- **Interaction:** no actions except retry on failure and view transaction.
- **A11y:** each transition announced; focus moves to the outcome.
- **Load:** confirming with elapsed time. **Err:** not found in window; failed with reason.
- **Reuse:** P-08 refund progress, P-04 → P-02.
- **Tech:** polling 2 s → backoff 10 s; stops on terminal status; SSE when available (G3).

### S-02.6 — Top-up (G2)
- **Purpose:** finish a bill across several tokens.
- **Resp:** remaining USDC and fiat; restart token options for the remainder.
- **Data:** intent `remainingUsdcMinor`.
- **Interaction:** as S-02.3/S-02.4 for the remainder.
- **Err:** remainder too small to route → suggest USDC or SOL.
- **Tech:** each payment gets its own reference (INV-7).

### S-02.7 — Mainnet wallet preview (G1)
- **Purpose:** show real long-tail coverage when the buyer's wallet is on devnet.
- **Resp:** accept any mainnet address or the sample; run the scan read-only; state that nothing is signed.
- **Data:** `POST /api/preview/scan` → same shape as S-02.3.
- **Interaction:** submit address; results replace previous results.
- **A11y:** results count announced.
- **Err:** invalid address; rate-limited (S-X.3). **Empty:** wallet holds no SPL tokens.
- **Reuse:** S-02.3 read-only mode.
- **Tech:** sample address in `lib/pay/constants.ts`; the preview is never used to build a transaction.

### S-02.8 — Devnet funding (G1)
- **Purpose:** unblock judges with an empty devnet wallet (F-06).
- **Resp:** detect insufficient devnet SOL/USDC; explain; link faucets; re-scan on return.
- **Data:** scan result for devnet.
- **Interaction:** re-scan on window focus.
- **Tech:** faucet URLs in constants.

---

## P-03 — Receipt

### S-03.1 — Verification status
- **Purpose:** say whether it's paid, by whom's authority (the chain).
- **Resp:** status sentence; verified-at time; network.
- **Data:** `GET /api/receipts/{id}`.
- **A11y:** status is exposed as the page's main heading (`h1`) so assistive tech announces it on arrival.
- **Load:** confirming state with live status (S-02.5 shared logic).

### S-03.2 — Amount reconciliation
- **Purpose:** trace fiat → USDC → token (Principle 7).
- **Resp:** fiat invoiced; FX used; USDC target; USDC received; overpay/shortfall; token and amount paid; (G2) per-payment breakdown.
- **Data:** receipt amounts (minor units + decimals).
- **A11y:** each amount labelled with what it is.
- **Tech:** formatting via `lib/money/`.

### S-03.3 — On-chain proof
- **Purpose:** let anyone check the transaction.
- **Resp:** transaction signature(s); explorer link per network; reference key.
- **Interaction:** copy signature; open explorer (new tab, disclosed).

### S-03.4 — Refund history (G4)
- **Purpose:** show money returned.
- **Resp:** each refund with amount, time, signature.
- **Empty:** absent when there are none.

### S-03.5 — Portable proof (G5)
- **Purpose:** take the proof elsewhere.
- **Resp:** provide the signed receipt token; link to P-05.
- **Interaction:** copy / download.

---

## P-04 — Pay link

### S-04.1 — Link identity and amount
- **Purpose:** turn a link visit into an invoice.
- **Resp:** vendor and label; fixed amount, or capture an open amount (S-01.1 logic); create intent; forward to P-02.
- **Data:** `GET /api/links/{slug}`, `POST /api/links/{slug}/invoices`.
- **Err:** paused/archived; amount invalid.
- **Tech:** idempotency key per visitor session.

---

## P-05 — Receipt verifier

### S-05.1 — Verifier
- **Purpose:** independent verification (INV-12).
- **Resp:** accept token or receipt URL; check signature with the published key; check chain; report each result separately.
- **Data:** E-06 public key; `POST /api/verify` (chain check only).
- **A11y:** results announced as a list of checks with outcomes.
- **Tech:** signature check in the browser (ed25519 via the web3.js stack already present).

---

## P-06 — Vendor sign-in

### S-06.1 — Wallet sign-in
- **Purpose:** prove wallet control.
- **Resp:** connect (S-02.2); request message; sign; verify; continue to `next`.
- **Data:** nonce endpoint; verify endpoint.
- **Err:** no message signing; rejected; expired.
- **Tech:** message text built server-side; client signs bytes it did not compose.

---

## P-07 — Ledger

### S-07.1 — Attention summary
- **Purpose:** surface what needs the vendor.
- **Resp:** counts of PARTIAL and UNMATCHED; totals received today/this week.
- **Data:** `GET /api/vendor/invoices/summary`.
- **Interaction:** each count applies the matching filter in S-07.2.

### S-07.2 — Invoice collection
- **Purpose:** find any invoice.
- **Resp:** paginated, filterable list (Phase 3 §8); open detail.
- **Data:** `GET /api/vendor/invoices?status&network&from&to&link&cursor`.
- **A11y:** table semantics where tabular; filter changes announce result counts.
- **Empty:** Phase 3 §11.
- **Tech:** cursor pagination; URL-param state.

### S-07.3 — Live updates
- **Purpose:** status changes without reload.
- **Resp:** subscribe to vendor events; invalidate affected queries; fall back to polling.
- **Data:** `GET /api/vendor/events` (SSE).
- **A11y:** new payments announced politely, rate-limited.

---

## P-08 — Invoice detail

### S-08.1 — Payment history
- **Purpose:** every payment toward this invoice.
- **Resp:** each payment: token, amount, USDC delta, status (incl. duplicate), signature, payer.

### S-08.2 — Refund (G4)
- **Purpose:** return money.
- **Resp:** refundable amount; choose amount; build, sign, verify.
- **Data:** `POST /api/vendor/receipts/{id}/refunds` → unsigned transaction.
- **Err:** exceeds refundable; insufficient USDC.

### S-08.3 — Invoice lifecycle
- **Purpose:** cancel or re-share.
- **Resp:** cancel while OPEN; re-share (S-01.3).
- **Err:** cancel refused once any payment confirmed.

---

## P-09 — Pay links

### S-09.1 — Link collection
- **Resp:** list links with state, amount mode, use and paid counts; change state.
- **Data:** `GET /api/vendor/links`.

### S-09.2 — Link editor
- **Resp:** label, fixed/open amount, currency, optional per-use expiry, slug.
- **Data:** `POST/PATCH /api/vendor/links`.
- **Err:** slug taken.

---

## P-10 — Settlement settings

### S-10.1 — Split rule (G4)
- **Purpose:** automatic sharing of receipts.
- **Resp:** recipients with basis points; remainder to vendor; validation; recipient cap.
- **Data:** `GET/PUT /api/vendor/settlement-rule`.
- **Err:** Σ ≠ 10 000; invalid recipient; over cap.

---

## P-11 — Statements

### S-11.1 — Period totals
- **Resp:** totals by currency and status for a period.

### S-11.2 — Export
- **Resp:** CSV for the period; columns in minor units with currency.
- **Data:** `GET /api/vendor/statements.csv?from&to` (streamed).

---

## P-12 — Cash out

### S-12.1 — Cash-out
- **Resp:** indicative NGN; start order; follow status.
- **Data:** `OfframpProvider` endpoints (Phase 7b).
- **Err:** provider unavailable; below minimum.

---

## Count

34 sections (3 shared + 31 page sections).
