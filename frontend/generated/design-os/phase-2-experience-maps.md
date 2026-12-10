# Phase 2 — Experience Maps

*AnyPay Design OS · v1.0 · 5 Dec 2026 · Prev: [Phase 1](phase-1-product-vision.md) · Next: [Phase 3](phase-3-information-architecture.md)*

Experiences come before pages. Each map traces to personas (`PER-*`), jobs (`JTBD-*`), rules (`BR-*`) and invariants (`INV-*`) from [Phase 1](phase-1-product-vision.md). Flow IDs `F-*` are used by every later phase.

## Index

| ID | Flow | Persona | JTBD | Gen | Kind |
|---|---|---|---|---|---|
| F-01 | Create an invoice | PER-V | 1 | G1 | Primary |
| F-02 | Pay an invoice | PER-B | 2, 3 | G1, G2 | Primary |
| F-03 | Verification → receipt | PER-B, PER-V | 4 | G1 | Primary |
| F-04 | Pay from a Blink | PER-B | 2, 3 | G1 | Primary |
| F-05 | Preview a real mainnet wallet | PER-J, PER-B | 5 | G1 | Supporting |
| F-06 | Judge mode: fund a devnet wallet | PER-J | 5 | G1 | Supporting |
| F-07 | Quote expiry and refresh | PER-B | 3 | G1 | Supporting |
| F-08 | Top up with a second token | PER-B | 2 | G2 | Supporting |
| F-09 | Vendor sign-in with a wallet | PER-V | 6 | G3 | Supporting |
| F-10 | Manage reusable pay links | PER-V | 6 | G3 | Primary |
| F-11 | Pay through a pay link | PER-B | 2, 3 | G3 | Primary |
| F-12 | Follow payments in the ledger | PER-V | 4, 6 | G3 | Primary |
| F-13 | Configure settlement splits | PER-V | 7 | G4 | Supporting |
| F-14 | Refund a payment | PER-V | 7 | G4 | Supporting |
| F-15 | Move USDC toward naira | PER-V | 7 | G4 | Supporting |
| F-16 | Download a statement | PER-V | 7 | G4 | Supporting |
| F-17 | Machine payment (HTTP 402) | PER-M | 8 | G5 | Primary |
| F-18 | Verify a portable receipt | Anyone | 4 | G5 | Supporting |
| F-19 | Outage and error recovery | All | 9 | G1 | Supporting |
| RH-* | Role homes | All | — | G1–G3 | Role home |

---

## F-01 — Create an invoice (G1)

- **User intent:** get a payable request for an exact fiat amount, in seconds.
- **Trigger:** a customer agrees to buy in a chat.
- **Entry points:** `/` directly; the vendor's bookmark; (G3) the ledger.
- **Journey:** state amount and currency → state the wallet that receives USDC → optionally add a note the buyer will see → confirm → receive a checkout link, a Solana Pay QR and a Blink link → share one of them.
- **Decision points:** which currency (defaults to the vendor's last choice, G3: the vendor's default); which share format suits the chat.
- **Emotional state:** in a hurry, mid-conversation; anxious about typing the wrong amount or wallet.
- **Failure paths:** invalid wallet address; amount ≤ 0 or above the configured ceiling; FX unavailable (CoinGecko down); network error on submit; double-submit.
- **Recovery paths:** inline correction with the reason; FX outage → "We can't get today's rate right now; try again in a minute" (BR-8: no stale rate); double-submit returns the same intent (BR-11, idempotency key).
- **System behaviour:** backend validates the wallet is a valid public key, converts fiat → USDC minor units with live FX at creation (stored as the invoice's USDC target), generates a unique `reference` keypair public key, stores the intent `OPEN`, returns link, Solana Pay URL and Blink URL.
- **Completion criteria:** an `OPEN` intent exists with a reference and a USDC target; the vendor holds a shareable link.
- **Dependencies:** CoinGecko `/simple/price` (FX); `POST /api/invoices`.

## F-02 — Pay an invoice (G1, G2)

- **User intent:** pay the bill with a token I already hold, without overpaying or getting burnt.
- **Trigger:** buyer opens a checkout link or scans the QR.
- **Entry points:** `/pay/[id]`; QR scan (Solana Pay URL opens the wallet directly, F-04-like path); Blink (F-04).
- **Journey:** see what is being paid for and its fiat amount → connect a wallet → the product lists tokens that can cover the bill, each with a plain-language safety level and (G2) what it really costs → choose one → a 60 s locked quote states the exact token amount → sign once → wait while the server verifies → land on the receipt.
- **Decision points:** which wallet; which token (suggested = safest, then cheapest); whether to accept a "costs more" or "risky" token after a warning; refresh an expired quote.
- **Emotional state:** cautious (a stranger's link), possibly unfamiliar with swaps; wants reassurance it is the right amount and safe.
- **Failure paths:** no wallet installed; wallet rejects connection; no token covers the bill; token can't be priced or routed (hidden with reason, BR-6); quote expires (F-07); user rejects signature; transaction fails or lands short; invoice already paid; RPC/CoinGecko/Jupiter down (F-19).
- **Recovery paths:** no wallet → install guidance for Phantom/Solflare; nothing covers the bill → (G2) top-up path F-08, else say which balance is closest; rejection → return to the locked quote if still valid; short payment → PARTIAL with the remaining amount and a top-up path; already paid → straight to the receipt.
- **System behaviour:** backend scans balances (mainnet: CoinGecko wallet balances; devnet: RPC token accounts), filters to coverable, fetches safety for the top 8 up front, (G2) fetches routed cost for the same cap, ranks by safety then premium. Quote creation re-prices the chosen token, computes exact base units in `BigInt`, stores a `QuoteSnapshot` with `expiresAt = now + 60 s` and its own per-payment `reference` (the intent's reference stays for the Solana Pay QR; per-quote references let several payments on one intent be told apart, INV-7), builds the transaction (mainnet: Jupiter `/order` ExactOut → `/build` ExactIn with slippage buffer into the vendor's USDC account + a 0-lamport self-transfer carrying the reference; devnet: direct transfer + reference) and returns it unsigned. After signature the client submits, then polls status; the server verifies (F-03).
- **Completion criteria:** intent reaches PAID (or PARTIAL with a stated shortfall) by server verification.
- **Dependencies:** wallet adapter; `GET /api/pay/{id}`, `POST /api/pay/{id}/scan`, `POST /api/pay/{id}/quotes`, `POST /api/pay/{id}/payments`, `GET /api/pay/{id}/status`; CoinGecko wallet balances, token price, token info, FX; Jupiter `/order`, `/build`; Helius RPC.

## F-03 — Verification → receipt (G1)

- **User intent (buyer):** know my payment worked. **(vendor):** know the money arrived and how much.
- **Trigger:** a signed transaction is submitted for an intent.
- **Entry points:** automatic after F-02/F-04/F-11/F-17; `/receipt/[id]` directly.
- **Journey:** "Confirming on Solana" state → confirmed → receipt with fiat amount, token paid, USDC received, any overpay, the explorer link and attribution.
- **Decision points:** none for the buyer; the vendor decides to release goods.
- **Emotional state:** brief suspense; relief at confirmation; vendor scepticism until proof.
- **Failure paths:** transaction not found within the verification window; found but short (PARTIAL); wrong recipient or token (UNMATCHED); duplicate payment; RPC down.
- **Recovery paths:** not found yet → keep waiting with honest elapsed time, then "We haven't seen it on-chain yet" with the explorer search; PARTIAL → shortfall + top-up; UNMATCHED → "This payment didn't match the invoice" with the transaction link and next step (contact vendor); duplicate → receipt notes the extra payment (vendor can refund, G4).
- **System behaviour:** `findReference(reference, confirmed)`; mainnet: `post − pre` USDC on the vendor's account ≥ expected; devnet: the same BigInt `post − pre` check on the transferred SOL or USDC; transition status once (INV-5); write `Receipt`; (G4) apply splits; (G5) sign the receipt.
- **Completion criteria:** a `Receipt` exists linked to an on-chain signature; status is terminal for this payment.
- **Dependencies:** Helius RPC; verification worker; `GET /api/receipts/{id}`.

## F-04 — Pay from a Blink (G1)

- **User intent:** pay without leaving the chat or post.
- **Trigger:** a Blink unfurls in X (if registered) or the buyer uses the Blink buttons on the checkout page (dial.to is paused).
- **Entry points:** Blink URL from F-01 or a pay link (F-10).
- **Journey:** see the bill and a small set of payment options (USDC, SOL, and the buyer's best-ranked token once their wallet is known) → choose → sign → see confirmation with a link to the receipt.
- **Decision points:** which option.
- **Emotional state:** casual, low attention; needs a one-tap feel.
- **Failure paths:** Blink client can't reach the action; quote expires while the wallet is open; wallet lacks the token.
- **Recovery paths:** the action returns a readable error and a link to the full checkout (`/pay/[id]`), which handles every edge case.
- **System behaviour:** `GET /api/actions/pay/[id]` returns metadata and parameterised actions; `POST` with the buyer's account returns a transaction built exactly as in F-02 (same quote rules, same reference) with Actions CORS headers; `actions.json` at the domain root maps the paths.
- **Completion criteria:** same as F-03.
- **Dependencies:** `@solana/actions`; the domain decision (Phase 1 A3).

## F-05 — Preview a real mainnet wallet (G1)

- **User intent (judge):** see that AnyPay works on the real long tail, not a toy list.
- **Trigger:** judge mode is on (the default) or the user asks to preview.
- **Entry points:** within checkout; (judges) linked from the README.
- **Journey:** provide any mainnet address or pick the provided sample → see that wallet's tokens priced, with coverage of this bill and safety levels → (G2) see routed cost for the top tokens → understand that no signing happens here.
- **Decision points:** own address vs sample.
- **Emotional state:** evaluative, curious, time-boxed.
- **Failure paths:** invalid address; empty wallet; tokens without price (shown as "can't price"); CoinGecko rate limit.
- **Recovery paths:** inline reason; offer the sample address; on 429, back off and say so.
- **System behaviour:** read-only; same scan and ranking pipeline as F-02 against mainnet, never builds a transaction.
- **Completion criteria:** a ranked, badged list for a real mainnet wallet is shown with attribution.
- **Dependencies:** CoinGecko wallet balances (Analyst tier), token info; `POST /api/preview/scan`.

## F-06 — Judge mode: fund a devnet wallet (G1)

- **User intent:** pay for real on devnet without spending money.
- **Trigger:** connected devnet wallet holds no SOL/USDC.
- **Entry points:** checkout when the devnet balance is insufficient.
- **Journey:** told the wallet needs devnet funds → follow the faucet link → return → balances refresh → continue F-02.
- **Failure paths:** faucet rate-limited; wallet on the wrong network.
- **Recovery paths:** alternative faucet; tell the user which network the wallet is on and how to switch.
- **System behaviour:** network is part of the intent; devnet intents verify against devnet RPC with live mainnet CoinGecko prices (BR-8 still holds: prices are real).
- **Completion criteria:** buyer holds enough devnet SOL or USDC to cover the quote.
- **Dependencies:** public devnet faucets (external).

## F-07 — Quote expiry and refresh (G1)

- **User intent:** not pay a stale price; recover quickly if time ran out.
- **Trigger:** 60 s elapse before signature, or the wallet is left open.
- **Journey:** remaining time is always announced → at zero, signing is blocked → refresh issues a new quote with the new amount and states whether it moved.
- **Failure paths:** user signs in the wallet after expiry (wallet still holds the old transaction).
- **Recovery paths:** the transaction carries a short blockhash validity; the server rejects payments against expired quotes; buyer is told "Price changed, refresh".
- **System behaviour:** server is authoritative on expiry (INV-2); client countdown is advisory.
- **Completion criteria:** only a valid quote can lead to an accepted payment.

## F-08 — Top up with a second token (G2)

- **User intent:** pay a bill no single token covers.
- **Trigger:** no single token covers the bill, or a payment landed PARTIAL.
- **Journey:** told the remaining amount → choose the next token → quote for the remainder → sign → status recomputes from the sum.
- **Failure paths:** second payment fails; remaining amount changes as quotes refresh.
- **Recovery paths:** intent stays PARTIAL with the remainder visible; the buyer can retry or stop (vendor sees PARTIAL).
- **System behaviour:** each payment carries its own reference (INV-7); status = Σ deltas vs target.
- **Completion criteria:** Σ deltas ≥ target → PAID.

## F-09 — Vendor sign-in with a wallet (G3)

- **User intent:** see my own invoices and links without creating an account.
- **Trigger:** vendor opens the ledger or a vendor-only action.
- **Journey:** connect wallet → sign a one-time message that states the domain, purpose and expiry → signed in.
- **Failure paths:** wallet can't sign messages; signature rejected; nonce expired; clock skew.
- **Recovery paths:** say which wallets support message signing; request a fresh message.
- **System behaviour:** backend issues a single-use nonce (Redis, short TTL), verifies the ed25519 signature, upserts `Vendor` by wallet, issues a session (existing JWT stack). Invoices previously created to this wallet are linked to the vendor.
- **Completion criteria:** a session bound to the vendor's wallet (INV-8).

## F-10 — Manage reusable pay links (G3)

- **User intent:** post one link per product or a "pay me any amount" link that keeps working.
- **Journey:** create a link with a label and either a fixed fiat amount or an open amount → get its URL and Blink → later pause, edit the label, or archive it.
- **Decision points:** fixed vs open amount; optional per-use expiry.
- **Failure paths:** duplicate slug; amount invalid.
- **System behaviour:** a `PayLink` is a template; each use creates a fresh intent with its own reference.
- **Completion criteria:** an active link that resolves to a new intent per payer.

## F-11 — Pay through a pay link (G3)

- **Journey:** open `/l/[slug]` → (open amount) state the amount → a new intent is created → continue as F-02.
- **Failure paths:** link paused or archived → say so, name the vendor, no payment possible.
- **System behaviour:** idempotency per visitor session so refreshes don't spawn intents.

## F-12 — Follow payments in the ledger (G3)

- **User intent:** know at a glance what is paid, pending, partial or unmatched.
- **Journey:** open the ledger → filter by status, period or link → open an invoice → see payments, receipt, (G4) splits and refunds.
- **System behaviour:** status updates delivered by server events (SSE) with polling fallback.
- **Completion criteria:** vendor can account for every intent.

## F-13 — Configure settlement splits (G4)

- **Journey:** define recipients and shares → system confirms they add up to 100 % → applies to new intents created afterwards.
- **Failure paths:** shares don't sum to 100 %; recipient wallet invalid.
- **System behaviour:** the settlement transaction pays each recipient's USDC account in the same transaction where size allows; otherwise the rule is rejected with the reason (recipient cap).

## F-14 — Refund a payment (G4)

- **Journey:** choose a receipt → choose full or partial amount → sign the refund from the vendor wallet → refund recorded and shown on the receipt.
- **Failure paths:** amount exceeds refundable (INV-10); vendor's USDC balance insufficient.
- **System behaviour:** backend builds an unsigned USDC transfer to the payer address recorded on the receipt, with its own reference; verified like a payment.

## F-15 — Move USDC toward naira (G4)

- **Journey:** see an indicative NGN amount for a chosen USDC amount → hand off to the chosen provider → status tracked.
- **System behaviour:** an `OfframpProvider` interface; provider chosen later through the `stackcraft` process; AnyPay never custodies.
- **Open:** provider unverified (Phase 1 A4).

## F-16 — Download a statement (G4)

- **Journey:** choose a period → receive a CSV with invoice fiat, FX at creation, USDC received, premium, splits, refunds, transaction links.
- **System behaviour:** generated server-side from receipts; amounts in minor units with currency columns.

## F-17 — Machine payment (G5)

- **User intent (machine):** pay for a resource over HTTP.
- **Journey:** client requests a vendor resource → receives 402 with payment requirements tied to an intent → pays (signed transaction) → retries with proof → receives the resource.
- **System behaviour:** same intent, same reference, same verifier as people (INV-11); proof is the transaction signature, checked server-side.
- **Open:** x402 protocol details unverified as of 5 Dec 2026 (Phase 1 A4).

## F-18 — Verify a portable receipt (G5)

- **Journey:** paste or open a receipt token → see whether the AnyPay signature is valid and whether the chain agrees with the amounts.
- **System behaviour:** verification is possible client-side with AnyPay's published public key plus an RPC lookup (INV-12).

## F-19 — Outage and error recovery (G1)

- **Triggers:** CoinGecko 429/5xx, Jupiter errors, RPC errors, backend down.
- **Behaviour:** each surface states what is unavailable in plain words and what still works; never substitutes stale or invented data (BR-8); retries use backoff, never tight loops; operators see the failure in metrics and logs (PER-O).

---

## Role Homes

| ID | Role | Lands on | Needs there | Gen |
|---|---|---|---|---|
| RH-V1 | Vendor, no session | `/` | Create and share an invoice immediately | G1 |
| RH-V3 | Vendor, signed in | `/ledger` | Status of recent intents, what needs attention (PARTIAL, UNMATCHED), create a new invoice or link | G3 |
| RH-B | Buyer | the link they were sent | The bill, a way to pay, nothing else | G1 |
| RH-J | Judge | README → `/` | A path through the Definition of Done in minutes | G1 |
| RH-M | Machine payer | the vendor's resource URL | A 402 with machine-readable requirements | G5 |
| RH-O | Operator | backend admin port (`/metrics`, health) | Error rates, CoinGecko credit use, verification lag | G1 |
