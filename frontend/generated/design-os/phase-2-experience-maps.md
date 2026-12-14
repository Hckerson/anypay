# Phase 2 — Experience Maps

AnyPay Design OS · Version 1.0 · Generated 2026-12-12

Previous: [Phase 1 — Product Vision](phase-1-product-vision.md) · Next: [Phase 3 — Information Architecture](phase-3-information-architecture.md)

Experiences are designed before pages. Each map below is one journey, independent of where it ends up in the sitemap (Phase 3). IDs are stable and cited by every later phase:

- **F1–F6:** primary flows (`{{PRIMARY_FLOWS}}`)
- **H1–H5:** role homes (`{{ROLE_HOMES}}`)
- **S1–S9:** supporting flows (`{{SUPPORTING_FLOWS}}`)
- **E-xxx:** the error recovery catalogue (§4), one row per `PayErrorCode`, `FieldErrorReason` and wallet error

Personas (`V-R1`–`V-R5`) and business rules (`V-BR*`) come from [Phase 1](phase-1-product-vision.md).

---

## Table of contents

1. Primary flows (F1–F6)
2. Role homes (H1–H5)
3. Supporting flows (S1–S9)
4. Error recovery catalogue
5. Status lifecycle reference
6. Assumptions

---

## 1. Primary flows

### F1 — Create an invoice

| Field | Definition |
| --- | --- |
| Persona | Merchant (`V-R1`) |
| Networks | Devnet always. Mainnet only while `GET /api/health` returns `liveEnabled: true` (`V-BR15`) |
| User intent | "Ask my customer for an exact amount in my currency." |
| Trigger | A job is done or goods are ready |
| Entry points | Typing the site address; a shared link to the home route; returning after a previous invoice |
| Endpoints | `GET /api/fx`, `GET /api/invoices/limits`, `GET /api/health`, `POST /api/invoices` |

**Journey**

1. The merchant arrives and is told what AnyPay does in one line (paid in USDC, buyer pays with any token).
2. They choose the currency (NGN, USD, EUR, GBP; default `DEFAULT_FIAT_CURRENCY` = NGN).
3. They enter the amount. The live USDC equivalent and the allowed range for that currency come from `GET /api/fx` (rate, `minMinor`, `maxMinor`, `quotedAt`), with CoinGecko attribution.
4. They enter the wallet that receives the USDC.
5. Optionally, a note for the buyer (≤ 140 characters, `V-BR4`).
6. They choose the network where both are open; otherwise devnet is the network and the reason is stated.
7. They submit. The frontend sends `POST /api/invoices` with a fresh `Idempotency-Key` per form submission, reused on retry.
8. The invoice is returned with `checkoutPath` and `receiptPath`; the flow continues to F2.

**Decision points:** currency; amount within limits; network (when mainnet is live); whether to add a note.

**Emotional state:** cautious ("will my customer understand this?") → relieved once the link exists.

**Failure paths**

| Failure | Detected by | Told |
| --- | --- | --- |
| Amount below or above the currency limit | Client validation against `GET /api/fx`; server `422` with `fields[].reason` `BELOW_MIN` / `ABOVE_MAX` | E-F1, E-F2 |
| Destination is not a Solana address | Client base58 check; server `INVALID_ADDRESS` | E-F3 |
| Mainnet chosen while closed | Server `NETWORK_DISABLED` | E-F4 |
| FX unavailable | `GET /api/fx` `503` / `429` | E-PRICE_UNAVAILABLE / E-RATE_LIMITED; the amount can still be entered but the USDC equivalent is withheld, never estimated (`V-BR19`) |
| Double submit | Same `Idempotency-Key` | The original invoice is returned (`V-BR10`); no duplicate |
| Network loss | Browser offline | S9 |

**Recovery paths:** every field error keeps the merchant's input and names the field; a retry reuses the idempotency key so a slow first request cannot create a second invoice.

**System behavior:** the server computes `usdcTargetMinor` from the FX rate at creation and stores `fxRateScaled`. The frontend never computes the USDC target; the displayed equivalent before submit is an indication from `GET /api/fx`, labelled as such.

**Completion criteria:** a `200` from `POST /api/invoices` with an `id`; the merchant can reach F2 for that id.

**Dependencies:** S1 not needed (the merchant needs no wallet connection to create); S3 (FX and limits).

---

### F2 — Share an invoice

| Field | Definition |
| --- | --- |
| Persona | Merchant (`V-R1`) |
| Networks | Both; the Blink and Solana Pay request carry the invoice's network |
| User intent | "Send this to my customer the way they like to pay." |
| Trigger | F1 completes, or the merchant reopens a checkout link they kept |
| Entry points | F1 success; the checkout route for an existing invoice |
| Endpoints | `GET /api/pay/{id}/links` (`checkoutPath`, `actionUrl`, `blinkUrl`, `solanaPayUrl`), `GET /api/pay/{id}` |

**Journey**

1. The merchant gets three ways to share: the checkout link, a Solana Pay request a wallet can scan, and a Blink.
2. They copy the link, let the customer scan the request, or post the Blink.
3. They can open the checkout themselves to watch it (H1 → F3 view as a non-paying visitor).

**Decision points:** which share method; whether to keep watching for payment.

**Emotional state:** hopeful; wants confirmation the link "looks legit".

**Failure paths:** links unavailable (`404` → E-NOT_FOUND; `422` → E-VALIDATION); copy to clipboard refused by the browser (tell the merchant to select and copy, `COPY_FAILED`).

**Recovery paths:** retry the links request; the checkout link can always be rebuilt from `checkoutPath` returned by `POST /api/invoices`, so sharing never depends on a second request succeeding.

**System behavior:** the Solana Pay request defaults to SOL on devnet and USDC on mainnet when no token is named (`SOLANA_PAY_DEFAULT_MINT`). Blinks unfurl only where registered; dial.to is paused (`V-C7`), so the Blink is demonstrated on the checkout itself (F3, step "Blink").

**Completion criteria:** the merchant has at least one share target copied or scanned.

**Dependencies:** F1.

---

### F3 — Pay with one token

| Field | Definition |
| --- | --- |
| Persona | Buyer (`V-R2`) |
| Networks | Devnet: direct SOL or USDC transfer. Mainnet: Jupiter swap to USDC (`V-C3`) |
| User intent | "Pay this bill with something I already hold." |
| Trigger | Receiving the link, scanning the QR, or opening the Blink |
| Entry points | Checkout route `/pay/{id}`; the checkout route with `?mint=` preselecting a token (`TOKEN_PARAM`); a wallet's in-app browser via the browse deep link |
| Endpoints | `GET /api/pay/{id}`, `POST /api/pay/{id}/scan`, `GET /api/tokens/{mint}/safety`, `GET /api/tokens/{mint}/cost`, `POST /api/pay/{id}/quotes`, `POST /api/pay/{id}/payments`, `GET /api/pay/{id}/status`, `POST /api/rpc/{network}` |

**Journey**

1. **Bill.** The buyer opens the checkout and learns who is being paid, how much in fiat, what the vendor will receive in USDC, the note, the network, and the invoice status (`GET /api/pay/{id}`).
2. **Connect** (S1). The buyer connects Phantom or Solflare.
3. **Scan.** `POST /api/pay/{id}/scan` with `owner` returns `options` (tokens that can cover the bill, already ranked by the server), `excluded` (with `reason` and `reasonText`), `suggestedIndex` and `remainingUsdcMinor`. Attribution accompanies the result.
4. **Choose.** The buyer picks a token. Each option carries its safety level and reasons (`SafetyLevel`, `SafetyReasonDto`), its value, whether it covers the bill, and whether it needs fee cover (`feeCovered`). The server's suggested option is the default choice. A `RISKY` token requires an explicit confirmation before quoting (S2).
5. **Quote.** `POST /api/pay/{id}/quotes` with `owner`, `mint`, and `sponsored` when the option needs fee cover. The quote returns `inBaseUnits` (what leaves the wallet), `outUsdcMinor` (what the vendor gets), `expiresAt`, `sponsored`, `reimbursementUsdcMinor`, `createsAccounts`, `rentLamports`, and the unsigned `transaction`.
6. **Hold.** The price is held until `expiresAt`, counted down against the server clock (`lib/server-clock.ts`). At 30 s and 10 s the remaining time is announced; under 15 s it is marked as running out (`COUNTDOWN_WARN_SECONDS`).
7. **Sign.** The buyer approves in their wallet (`signTransaction`). With fee cover, the wallet signs as owner only and the fee payer must not change (`FEE_PAYER_CHANGED`).
8. **Submit.** `POST /api/pay/{id}/payments` with `quoteId` and `signedTransaction`.
9. **Confirm.** The status is polled every `STATUS_POLL_MS` (2 s) via `GET /api/pay/{id}/status` until a terminal invoice status or `LANDING_TIMEOUT_MS` (90 s).
10. **Done.** On `PAID`, the buyer is taken to the receipt (F6). On `PARTIAL`, the remaining amount is shown and the buyer can pay the rest (back to step 3).

**Decision points:** which token; whether to accept a `RISKY` token; whether to accept fee cover; whether to re-quote after expiry; whether to pay the rest after `PARTIAL`.

**Emotional state:** curious → careful at the choice → tense at signing → relieved at confirmation. The countdown is the most stressful moment; the product reduces it by stating the outcome of expiry ("nothing is charged, get a new price").

**Failure paths**

| Failure | Detected by | Recovery |
| --- | --- | --- |
| Invoice not found | `GET /api/pay/{id}` `404` | E-NOT_FOUND |
| Invoice not payable (`PAID`, `UNMATCHED`, `EXPIRED`, `CANCELLED`) | status, or `409 INVOICE_NOT_PAYABLE` | E-INVOICE_NOT_PAYABLE; `PAID` links to the receipt |
| No wallet installed | wallet adapter | S1 |
| Wallet holds nothing that can pay | scan returns no `options` | Offer F4 (dust plan) when two or more holdings exist; list `excluded` reasons; on devnet, link the faucets (S1) |
| Quote expires before signing | countdown reaches zero | Signing is blocked; "Get a new price" re-quotes (E-QUOTE_EXPIRED) |
| Quote expires while the wallet is open | submit returns `410 QUOTE_EXPIRED` | E-QUOTE_EXPIRED; nothing was charged |
| Buyer rejects in the wallet | wallet error | `SIGNING_FAILED`; the quote stays usable until expiry |
| Wallet cannot sign | wallet error | `SIGNER_UNAVAILABLE`; suggest the other supported wallet |
| Fee payer altered by the wallet | signing check | `FEE_PAYER_CHANGED`; re-quote |
| Simulation fails | `422 SIMULATION_FAILED` | E-SIMULATION_FAILED; pick another token |
| Not enough balance | `422 INSUFFICIENT_BALANCE` | E-INSUFFICIENT_BALANCE |
| Fee cover unavailable | `503 SPONSOR_UNAVAILABLE` | E-SPONSOR_UNAVAILABLE; pay own fee |
| Payment never lands | 90 s without a terminal status | `LANDING_TIMED_OUT`; keep polling on request; the receipt route shows the truth later |
| Payment short | status `PARTIAL`, payment `SHORT` | Show remaining; "Pay the rest" |
| Payment unmatched | status `UNMATCHED` | Explain verification failed; never say paid |
| Double submit | same quote submitted twice | The original payment is returned (`V-BR10`) |

**System behavior:** the server ranks, prices, decides safety, builds the transaction (including the reference key and any account creation), verifies on-chain (`post − pre` balance delta), and writes the receipt. The status endpoint runs the verifier at most every 2 s and answers within 2.5 s (`STATUS_VERIFY_*`).

**Completion criteria:** invoice status `PAID` from `GET /api/pay/{id}/status`; the receipt is reachable.

**Dependencies:** S1, S2, S3; F6.

---

### F4 — Pay with up to three tokens (dust plan)

| Field | Definition |
| --- | --- |
| Persona | Buyer (`V-R2`) |
| Networks | Mainnet: up to 3 legs. Devnet: up to 2 legs (`V-BR13`). With fee cover on devnet, USDC only (`V-BR14`) |
| User intent | "None of my tokens covers it alone; use a few together." |
| Trigger | The scan shows no single covering option, or the buyer chooses to combine |
| Entry points | F3 step 4; the checkout with `?mint=plan` (`PLAN_CHOICE`) |
| Endpoints | `POST /api/pay/{id}/plan`, `POST /api/pay/{id}/quotes/batch`, `POST /api/pay/{id}/payments` (once per leg), `GET /api/pay/{id}/status` |

**Journey**

1. The buyer asks for a plan. `POST /api/pay/{id}/plan` with `owner` and optional `sponsored` returns `legs` (in spending order), `payable`, `shortUsdcMinor`, `dropped` (legs swapped out, with reason), `skipped` (`RISKY` holdings left out, with reasons).
2. If `payable` is false, the buyer is told how much is still missing and nothing can be signed.
3. If `payable` is true, the buyer reviews the legs: each token, the amount spent, and the USDC it settles as.
4. `POST /api/pay/{id}/quotes/batch` locks a quote for each leg with one shared lock time.
5. The wallet is asked once for every leg (`signAllTransactions` where available; `PAY_COPY.oneApproval`).
6. Legs are submitted in turn; the next leg waits for the previous to land (`lib/pay/pay-batch.ts`). Each leg has its own state: waiting, sending, sent, landed, failed (`LEG_STATUS`).
7. Status polling continues until `PAID`, then F6.

**Decision points:** accept the plan or go back to a single token; turn fee cover on or off (devnet); after a failed leg, re-plan.

**Emotional state:** pleasantly surprised ("my dust is worth something") → watchful through several confirmations.

**Failure paths**

| Failure | Recovery |
| --- | --- |
| Plan throttled (4 per minute) | E-RATE_LIMITED with `retryAfter` countdown |
| A leg has no route or fails simulation during planning | The server re-picks up to `PLAN_REPICK_LIMIT` = 2 times; dropped legs are listed with their reason |
| Not payable | `shortUsdcMinor` shown; suggest a top-up or a single token |
| A leg fails after an earlier leg landed | `LANDING_FAILED`; the invoice is `PARTIAL`; "Pay the rest" re-plans the remainder |
| First leg does not land within 90 s | `LANDING_TIMED_OUT`; later legs are held, never sent blind |
| Quote expiry mid-batch | E-QUOTE_EXPIRED for the remaining legs; re-plan |

**System behavior:** the server chooses and orders the legs (up to `MIX_CANDIDATE_LIMIT` = 12 holdings considered). The frontend never picks a combination.

**Completion criteria:** invoice `PAID`.

**Dependencies:** F3 (bill, connect, scan), S1, S2.

---

### F5 — Preview a mainnet wallet (read-only)

| Field | Definition |
| --- | --- |
| Persona | Evaluator (`V-R3`); any curious buyer |
| Networks | Mainnet only, read-only (`V-BR16`) |
| User intent | "Show me real CoinGecko data on a real wallet without spending anything." |
| Trigger | Judging; curiosity from the checkout or the home route |
| Entry points | The preview route `/preview`; the checkout's preview job; the README link |
| Endpoints | `POST /api/preview/scan`, `POST /api/preview/plan`, `GET /api/tokens/{mint}/safety` |

**Journey**

1. The evaluator pastes a mainnet address or chooses the sample wallet (`PREVIEW_SAMPLE_ADDRESS`).
2. `POST /api/preview/scan` returns `tokens`, `excluded`, `totalValueUsdMicro`, `scannedAt`, `source`.
3. Safety results arrive for the 10 most valuable tokens automatically (`PREVIEW_SAFETY_AUTO_COUNT`), two at a time (`PREVIEW_SAFETY_CONCURRENCY`); the rest are checked on request in batches of 10.
4. Optionally, the evaluator asks "could this wallet pay a bill of X?" `POST /api/preview/plan` with `address`, `fiatCurrency`, `fiatMinor` returns the plan it would use.
5. Attribution accompanies every price, value and safety result.

**Decision points:** sample or own address; whether to check more tokens; whether to try a plan amount.

**Emotional state:** evaluative, skeptical → convinced by real long-tail data.

**Failure paths:** invalid address (client base58 check; server `422`); wallet unreadable (`503 RPC_UNAVAILABLE` / `PRICE_UNAVAILABLE`); throttled (`429`); no priced tokens (empty result, not an error); a safety check fails for one token (that token alone shows "Retry").

**Recovery paths:** retry per request; per-token safety retry; switch to the sample wallet.

**System behavior:** nothing is signed and nothing is written. Ranking and safety are server-side.

**Completion criteria:** a priced token list with safety results for at least the 10 most valuable tokens.

**Dependencies:** S2, S3.

---

### F6 — Read the receipt

| Field | Definition |
| --- | --- |
| Persona | Buyer (`V-R2`), Merchant (`V-R1`) |
| Networks | Both |
| User intent | "Prove this was paid." |
| Trigger | F3 or F4 completes; the merchant opens the receipt link |
| Entry points | Automatic after `PAID`; `receiptPath` from the invoice; a shared receipt link |
| Endpoints | `GET /api/receipts/{id}` |

**Journey**

1. The receipt states the bill (fiat, FX rate used, USDC target), what the vendor received, any overpay, when it was verified, and each payment (token, amount, settled USDC, signature, status), with an explorer link per signature (`lib/explorer.ts`) and attribution.
2. The holder can copy the link or print it.

**Decision points:** none required.

**Emotional state:** relief, closure.

**Failure paths:** receipt not found (`404`); invoice not yet paid (the response carries only the status, `V-BR18`) → the receipt says it is not paid yet, and for `OPEN`/`PARTIAL` links back to the checkout; `UNMATCHED` → states verification failed.

**Recovery paths:** refresh; return to the checkout to pay the rest.

**System behavior:** the receipt is server-rendered from verified data; the frontend adds nothing it did not receive.

**Completion criteria:** status `PAID` with `verifiedAt` and at least one `CONFIRMED` payment.

**Dependencies:** F3 or F4.

---

## 2. Role homes

| ID | Role | Lands on | Needs there | Endpoints |
| --- | --- | --- | --- | --- |
| H1 | Merchant | Invoice creation (home route) | Start F1 with no friction; understand the promise in one line | F1 endpoints |
| H2 | Buyer | The invoice's checkout | Know what they're paying and to whom before connecting anything | F3 endpoints |
| H3 | Evaluator | The wallet preview | Run F5 with one action (sample wallet) | F5 endpoints |
| H4 | Account holder | Their profile | See and edit their details | `GET /api/users/me`, `PATCH /api/users/{id}` |
| H5 | Admin | Users and stats | See sign-up totals and series; find and manage a user | `GET /api/stats/users/total`, `GET /api/stats/users/series`, `GET /api/users` |

Each role home has the same map shape; the flows they host are in §1 (F1, F3, F5) and §3 (S6, S7).

- **H4 / H5 trigger:** successful sign-in (S5). The dashboard entry route routes an `ADMIN` to H5 and a `USER` to H4.
- **H4 / H5 failure:** expired or missing session → sign-in with a `next` parameter (`NEXT_PARAM`) to return; a `USER` reaching an admin route → not found, never a hint that the route exists.

---

## 3. Supporting flows

### S1 — Wallet connect and network

- **Personas:** Buyer. **Networks:** the invoice's network decides the RPC (`POST /api/rpc/{network}`).
- **Intent:** "Let the page see my tokens so I can pay."
- **Journey:** choose a wallet from those detected (Phantom and Solflare preferred, `PREFERRED_WALLETS`) → approve in the wallet → the address is known; the scan (F3 step 3) runs. Reconnects silently on return (`WALLET_TRIGGER.restoring`).
- **Decision points:** which wallet; on mobile without a wallet browser, open the bill inside the wallet app (browse deep link, `lib/wallet/links.ts`).
- **Failure paths:** no wallet detected (desktop: get a wallet; mobile: open in wallet app); approval rejected; wallet on a different cluster than the invoice (tell the buyer which network the bill is on; on devnet, link the faucets `DEVNET_FAUCETS`).
- **Recovery:** retry connect; switch wallet; disconnect and reconnect.
- **Completion:** an address is available to the scan.

### S2 — Token safety detail

- **Personas:** Buyer, Evaluator. **Networks:** mainnet data (CoinGecko prices mainnet tokens); devnet settlement assets are `SAFE` by rule (`SETTLEMENT_ASSET_SAFETY`).
- **Intent:** "Why is this token marked risky?"
- **Endpoints:** `GET /api/tokens/{mint}/safety` (level, reasons with `code`, `text`, `measured`, `rulesVersion`, `source`); `GET /api/tokens/{mint}/cost?…` (routed cost, `premiumBps`).
- **Journey:** request the detail for one token → read each reason in plain words with the measured value → for `RISKY`, confirm or pick another.
- **States:** every `SafetyLevel` (`SAFE`, `CAUTION`, `RISKY`, `UNKNOWN`) and every reason code (`HONEYPOT`, `MINT_AUTHORITY`, `FREEZE_AUTHORITY`, `TOP_HOLDERS`, `LOW_SCORE`, `LOW_LIQUIDITY`, `VOLATILE`, `NO_DATA`) has a defined state in Phases 4–6.
- **Failure:** `422` invalid mint; `429` throttled; the detail fails while the list stays usable.

### S3 — Live FX and invoice limits

- **Endpoints:** `GET /api/fx` (rates, `scale`, `quotedAt`, `source`), `GET /api/invoices/limits`.
- **Journey:** read on F1 entry; cached (`QUERY_STALE_MS` 15 s); refreshed when stale.
- **Failure:** `503` / `429` → the amount is still enterable but the equivalent and the limits are marked unavailable; submit relies on server validation. Never fall back to constants (`V-BR3`, `V-BR19`).

### S4 — Register

- **Persona:** Account holder. **Endpoints:** `POST /api/auth/register` (`fullName`, `email`, `password`, optional `phoneNumber`), via the frontend route handler `/api/register` which sets the session cookie (`lib/api-routes.ts`).
- **Journey:** enter details → submit → signed in → H4.
- **Failure:** `409 USER_EXISTS` → offer sign-in; password outside 8–72 (`V-BR21`); account created but session failed (`SESSION_UNAVAILABLE`) → sign in manually.

### S5 — Sign in and sign out

- **Endpoints:** `POST /api/auth/login`, via the frontend route handler `/api/session`.
- **Journey:** email + password → session cookie (`SESSION_COOKIE`, 7 days) → `next` route or role home. Sign out clears the frontend session (Phase 1 A7).
- **Failure:** `401` → `INVALID_CREDENTIALS` (never says which field); throttled; account `SUSPENDED` or `PENDING` (the backend decides; the message is passed through in plain words).

### S6 — Edit profile

- **Persona:** Account holder. **Endpoints:** `GET /api/users/me`, `PATCH /api/users/{id}` (own id).
- **Journey:** read details → change full name, email, phone, bio → save → confirmation announced.
- **Failure:** `409` email taken; `403 OWN_PROFILE_ONLY`; session expired.
- **Change password:** **No endpoint** for a current-password check (Phase 1 A4). Until it lands, the action reports "unavailable" (`PASSWORD_UNAVAILABLE`); it never silently falls back to `PATCH` without the current password.

### S7 — Admin user management and sign-up stats

- **Persona:** Admin. **Endpoints:** `GET /api/users`, `POST /api/users`, `GET /api/users/{id}`, `PATCH /api/users/{id}` (role, status), `DELETE /api/users/{id}`, `GET /api/stats/users/total`, `GET /api/stats/users/series` (`period` = `day` | `month` | `year`; series lengths 7, 12, 5).
- **Journey:** read totals and the series → browse users (page size 20, max 100) → open a user → change role or status, or delete with confirmation → create a user.
- **Failure:** `403` for non-admins; `CANNOT_REMOVE_SELF`; `409` on create with an existing email; `404` user gone.

### S8 — Server status (health)

- **Endpoint:** `GET /api/health` (`status`, `network`, `liveEnabled`).
- **Journey:** read once per session; decides whether mainnet is offered in F1 and whether mainnet checkouts can take payment.
- **Failure:** health unreachable → treat mainnet as closed and say so; devnet stays usable.

### S9 — Not-found and server-error recovery

- **Not found:** an unknown route, an unknown invoice id, an unknown receipt id, or an admin route requested by a non-admin. The user learns what was not found and gets a way home (`NOT_FOUND_TITLE`, `HOME_LABEL`).
- **Server error:** an unhandled render error. The user is told the page hit an error, can retry the segment, or go home (`ERROR_TITLE`, `RETRY_LABEL`).
- **Offline:** the browser reports offline (`lib/network.ts`). Mutations are held and the user is told; on reconnect a notice confirms for `ONLINE_NOTICE_MS` (3 s). Nothing is retried automatically against payments.

---

## 4. Error recovery catalogue

Every `PayErrorCode` has a recovery path here and a message rule in Phase 6. The action mapping is `PAY_ERROR_ACTION` in `lib/pay/constants.ts`; copy is `PAY_ERROR_COPY`.

| ID | Code (HTTP) | Meaning | Money moved? | Recovery action | Where it can arise |
| --- | --- | --- | --- | --- | --- |
| E-VALIDATION | `VALIDATION` (422) | Input invalid; `fields[]` lists each field | No | Fix the named fields (`fixFields`) | F1, F3–F5, S4–S7 |
| E-NOT_FOUND | `NOT_FOUND` (404) | Invoice or receipt unknown | No | None in place; go home (`none`) | F2, F3, F6 |
| E-INVOICE_NOT_PAYABLE | `INVOICE_NOT_PAYABLE` (409) | Status is not `OPEN`/`PARTIAL` | No | None; `PAID` links to the receipt | F3, F4 |
| E-QUOTE_EXPIRED | `QUOTE_EXPIRED` (410) | Lock passed before submit | No | Get a new price (`requote`) | F3, F4 |
| E-PRICE_UNAVAILABLE | `PRICE_UNAVAILABLE` (503) | CoinGecko price missing | No | Try again (`retry`) | F1, F3, F5 |
| E-ROUTE_UNAVAILABLE | `ROUTE_UNAVAILABLE` (503) | No swap route for this token | No | Pick another token (`pickAnotherToken`) | F3, F4 |
| E-ROUTING_UNAVAILABLE | `ROUTING_UNAVAILABLE` (503) | Jupiter not responding | No | Try again (`retry`) | F3, F4 |
| E-RPC_UNAVAILABLE | `RPC_UNAVAILABLE` (503) | Solana RPC not responding | No | Try again (`retry`) | F3–F5 |
| E-RATE_LIMITED | `RATE_LIMITED` (429) | Throttled; `retryAfter` seconds | No | Wait, then try again (`wait`), counting down `retryAfter` | All |
| E-INSUFFICIENT_BALANCE | `INSUFFICIENT_BALANCE` (422) | Wallet can't cover it | No | Work out a new plan (`replan`) | F3, F4 |
| E-SIMULATION_FAILED | `SIMULATION_FAILED` (422) | Network rejected in simulation | No ("Nothing was charged") | Pick another token (`pickAnotherToken`) | F3, F4 |
| E-AMOUNT_TOO_SMALL | `AMOUNT_TOO_SMALL` (422) | Too little SOL to open a new wallet | No | Pick another token, e.g. USDC (`pickAnotherToken`) | F3, F4 |
| E-SPONSOR_UNAVAILABLE | `SPONSOR_UNAVAILABLE` (503) | Fee cover off or exhausted | No | Pay my own fee (`payOwnFee`) | F3, F4 |

Field errors (`FieldErrorReason`, copy in `FIELD_ERROR_COPY`):

| ID | Reason | Recovery |
| --- | --- | --- |
| E-F1 | `BELOW_MIN` | Raise the amount to at least the currency minimum |
| E-F2 | `ABOVE_MAX` | Lower the amount to at most the currency maximum |
| E-F3 | `INVALID_ADDRESS` | Re-enter a Solana address |
| E-F4 | `NETWORK_DISABLED` | Use devnet; mainnet is closed |
| E-F5 | `INVALID` | Check the value |

Wallet and landing errors (frontend-detected, copy in `lib/pay/constants.ts` and `lib/wallet/errors.ts`):

| ID | Condition | Recovery |
| --- | --- | --- |
| E-W1 | `SIGNING_FAILED` — the buyer declined | Approve again while the price holds |
| E-W2 | `SIGNER_UNAVAILABLE` — the wallet can't sign | Use another supported wallet |
| E-W3 | `FEE_PAYER_CHANGED` — the wallet altered the fee payer | Get a new price |
| E-W4 | `LANDING_TIMED_OUT` — no terminal status within 90 s | Keep waiting on request; check the receipt later |
| E-W5 | `LANDING_FAILED` — a dust leg failed after another landed | Pay the rest |

## 5. Status lifecycle reference

**Invoice (`IntentStatus`)** — every value has a state in Phases 4–6.

| Status | Payable | Meaning for the buyer | Meaning for the merchant |
| --- | --- | --- | --- |
| `OPEN` | Yes | Ready to pay | Waiting for payment |
| `PARTIAL` | Yes | Part paid; remaining shown | Short; more to come |
| `PAID` | No | Done; receipt available | Paid in full, verified |
| `UNMATCHED` | No | Verification failed; not paid | Needs review |
| `EXPIRED` | No | Can't be paid any more | Create a new invoice |
| `CANCELLED` | No | Can't be paid | Cancelled by the backend |

**Payment (`PaymentStatus`):** `PENDING` (confirming), `CONFIRMED`, `SHORT` (landed but under the leg's target), `UNMATCHED` (wrong token or recipient), `DUPLICATE` (paid twice, recorded and flagged), `FAILED` (failed on-chain).

**Safety (`SafetyLevel`):** `SAFE`, `CAUTION`, `RISKY` (requires confirmation), `UNKNOWN` (no data; stated, never assumed safe).

## 6. Assumptions

- The merchant re-finds an invoice by keeping its link; there is no invoice history (Phase 1 A1).
- A merchant watches for payment by opening the checkout or the receipt route; there are no notifications (Phase 1 A2).
- `excluded` reason `NEEDS_SOL_FOR_FEES` appears only when fee cover is off; with fee cover on such tokens arrive as options with `feeCovered: true` (`docs/HANDOFF_ZERO_SOL_DUST.md`).
