# Phase 4 — Page Blueprints

AnyPay Design OS · Version 1.0 · Generated 2026-12-12

Previous: [Phase 3 — Information Architecture](phase-3-information-architecture.md) · Next: [Phase 5 — Section Blueprints](phase-5-section-blueprints.md)

One functional blueprint per page in the Phase 3 registry (P01–P13). Each page serves at least one Backend Contract endpoint group, except the error pages. States describe what happens and what the user is told, never where anything appears.

Every page's **Dependencies** names its sections by ID; [Phase 5](phase-5-section-blueprints.md) defines each one. Cross-cutting sections (`X-S1`–`X-S3`) apply to several pages.

---

## Table of contents

- P01 Invoice creation
- P02 Checkout
- P03 Receipt
- P04 Wallet preview
- P05 Sign in
- P06 Register
- P07 Dashboard entry
- P08 Profile and settings
- P09 Users
- P10 User detail
- P11 Sign-up stats
- P12 Not found (404)
- P13 Server error (500)
- Cross-cutting sections
- Omitted generic pages
- Assumptions

---

## P01 — Invoice creation

| Field | Definition |
| --- | --- |
| Route | `/` · `(public)` |
| Purpose | Let a merchant create a fiat-priced invoice and share it |
| Business objective | Start the demo story (`V-G2`); lead with fiat-priced invoices (`V-P1`) |
| User objective | "Ask my customer for ₦25,000 and get a link." |
| Flows | F1, F2, H1, S3, S8 |
| Permissions | Public |
| Networks | Devnet always; mainnet when `liveEnabled` (`V-BR15`) |

**Primary tasks**

1. Understand what AnyPay will do with my money.
2. Request an exact amount in my currency.
3. Be paid into my own wallet.
4. Send the request to my customer.
5. See AnyPay work on a real wallet before trusting it (to P04).

**Required data**

| Data | Endpoint |
| --- | --- |
| FX rates, per-currency min and max, `quotedAt`, `source` | `GET /api/fx` |
| Per-currency limits (when FX is down) | `GET /api/invoices/limits` |
| Which networks are open | `GET /api/health` |
| The created invoice (`id`, `checkoutPath`, `receiptPath`, `usdcTargetMinor`) | `POST /api/invoices` (header `Idempotency-Key`) |
| Share targets | `GET /api/pay/{id}/links` |

**Device needs**

- Phone: the merchant is often standing with the customer; creating and showing a scannable request must work one-handed, with the numeric keyboard for the amount and paste for the wallet address.
- Desktop: copy the link into a chat or email; paste an address from a wallet extension.

**Loading states**

- FX and limits loading: the form is usable; the USDC equivalent and range say they are loading.
- Creating: the submit is busy and repeat submits are ignored (the idempotency key makes a retry safe anyway).
- Links loading after create: the checkout link (from `checkoutPath`) is available immediately; the QR and Blink follow.

**Empty states**

- Before any input: the amount has no equivalent yet; nothing is shown as an error.

**Error states**

| Condition | Told |
| --- | --- |
| Field errors (`BELOW_MIN`, `ABOVE_MAX`, `INVALID_ADDRESS`, `NETWORK_DISABLED`, `INVALID`) | Per field, in `FIELD_ERROR_COPY` words, input kept |
| FX `503` / `429` | "We couldn't get a live rate" with retry; the equivalent is withheld, never estimated |
| Health unreachable | Mainnet is unavailable; devnet works |
| Create `503` / `429` | E-PRICE_UNAVAILABLE / E-RATE_LIMITED with `retryAfter` |
| Offline | X-S2 |

**Success states**

- Invoice created: the merchant is told it's ready, the amount and the USDC target are confirmed, and the three share targets are available (F2). Focus moves to the confirmation and it is announced.

**Dependencies:** Sections P01-S1 Product promise, P01-S2 Network availability, P01-S3 Invoice details, P01-S4 Live rate and limits, P01-S5 Share targets; X-S1, X-S2, X-S3.

**Implementation notes**

- Server Component shell; the form is a client island using `lib/money.ts` to convert the typed decimal to minor units (`V-BR2`). Validation schema composes the generated `CreateInvoiceDto` schema with live limits.
- The idempotency key is generated with `crypto.randomUUID()` once per form attempt and kept across retries of that attempt.
- After success the URL does not change; the checkout link is the shareable artifact. Reload returns to an empty form by design (no invoice history, Phase 1 A1).

---

## P02 — Checkout

| Field | Definition |
| --- | --- |
| Route | `/pay/[id]` (`?mint=<mint>` or `?mint=plan`) · `(public)` |
| Purpose | Let a buyer pay an invoice with any token they hold, and let the merchant watch it |
| Business objective | Prove "pay with any token, settle in USDC" (`V-P2`) with CoinGecko data at work (`V-G3`) |
| User objective | "Pay this bill with something I hold, safely, without surprises." |
| Flows | F2 (watch, share, Blink), F3, F4, H2, S1, S2 |
| Permissions | Public |
| Networks | The invoice's network. Devnet: direct transfer. Mainnet: swap to USDC; payable only while `liveEnabled` |

**Primary tasks**

1. Know who I'm paying, how much, and that it's genuine.
2. Connect my wallet.
3. Choose a token I'm willing to spend, knowing whether it's safe.
4. Combine small balances when no single token is enough.
5. See exactly what I'll spend before I sign.
6. Approve once and know when it's done.
7. Pay the rest when only part landed.
8. (Merchant) share the bill and watch it get paid.

**Required data**

| Data | Endpoint |
| --- | --- |
| Invoice: amount, currency, USDC target and received, destination, note, network, status, `reference`, paths | `GET /api/pay/{id}` (server-rendered) |
| Live status, remaining, payments | `GET /api/pay/{id}/status` (polled every 2 s while a payment is in flight) |
| Wallet's payable options, excluded tokens, suggestion, remaining | `POST /api/pay/{id}/scan` |
| Safety detail for one token | `GET /api/tokens/{mint}/safety` |
| Routed cost for one token | `GET /api/tokens/{mint}/cost?intentId=&owner=` |
| Locked quote | `POST /api/pay/{id}/quotes` |
| Dust plan | `POST /api/pay/{id}/plan` |
| Locked quotes for each leg | `POST /api/pay/{id}/quotes/batch` |
| Payment submission | `POST /api/pay/{id}/payments` |
| Share targets | `GET /api/pay/{id}/links` |
| Blink rendering | `GET /api/actions/pay/{id}` (via `actionUrl`) |
| Wallet RPC | `POST /api/rpc/{network}` (wallet adapter only) |
| Server time for the countdown | `Date` header of API responses (`lib/server-clock.ts`) |

**Device needs**

- Phone (most buyers): the bill is opened from a chat or a scan, often outside a wallet's browser; the buyer must be able to hand off to their wallet app (browse deep link) and come back without losing the bill. Signing happens in the wallet app.
- Desktop: a wallet extension signs in place; the buyer can read safety reasons at leisure.
- Both: the countdown must stay perceivable while the wallet is in front.

**Loading states**

| Moment | Behaviour |
| --- | --- |
| Bill | Server-rendered; no client loading for the bill itself |
| Reconnecting wallet | Says it is reconnecting (`WALLET_COPY.reconnecting`) |
| Scanning | Says it is finding tokens that can pay; previous results are not shown as current |
| Safety detail | Per token, independent of the list |
| Planning | "Working out which tokens to use" (`PAY_COPY.planning`) |
| Quoting | "Locking your price" |
| Approving | "Approve in your wallet" |
| Submitting | "Sending your payment" |
| Confirming | "Waiting for the network to confirm"; each dust leg has its own state |

**Empty states**

| Condition | Told |
| --- | --- |
| Wallet not connected | "Connect a wallet to see your price." |
| Nothing in the wallet can pay | Why each held token was left out (`reasonText`); on devnet, where to get test money (faucets); a dust plan is offered if two or more holdings exist |
| Plan not payable | "These tokens can't cover the bill together." with the shortfall |
| No payments yet (merchant watching) | The bill is waiting for payment |

**Error states**

Every `PayErrorCode` that can reach this page (E-VALIDATION, E-INVOICE_NOT_PAYABLE, E-QUOTE_EXPIRED, E-PRICE_UNAVAILABLE, E-ROUTE_UNAVAILABLE, E-ROUTING_UNAVAILABLE, E-RPC_UNAVAILABLE, E-RATE_LIMITED, E-INSUFFICIENT_BALANCE, E-SIMULATION_FAILED, E-AMOUNT_TOO_SMALL, E-SPONSOR_UNAVAILABLE) and every wallet error (E-W1–E-W5) produces its Phase 2 recovery action. E-NOT_FOUND renders P12 with `BILL_NOT_FOUND`. A failure to load the bill otherwise renders `BILL_ERROR` with retry.

**Invoice status states**

| `IntentStatus` | Behaviour |
| --- | --- |
| `OPEN` | Payable; full flow available |
| `PARTIAL` | Payable; received and remaining stated; "Pay the rest" restarts from scan against `remainingUsdcMinor` |
| `PAID` | Not payable; told it's paid; receipt route offered; a buyer who just paid is taken there automatically |
| `UNMATCHED` | Not payable; told the payment could not be verified and the vendor will need to review; never "paid" |
| `EXPIRED` | Not payable; told the bill expired and to ask the vendor for a new one |
| `CANCELLED` | Not payable; told the bill was cancelled |

**Success states**

- `PAID` after this buyer's payment: "Paid. Opening your receipt" announced, then P03.
- Quote locked: amount out, vendor receives, any fee cover and reimbursement, any one-time account setup, and the time held are all known before signing.

**Dependencies:** Sections P02-S1 Bill, P02-S2 Payment progress, P02-S3 Wallet connection, P02-S4 Token choice, P02-S5 Safety detail, P02-S6 Dust plan, P02-S7 Price hold, P02-S8 Approve and send, P02-S9 Share and Blink, P02-S10 Test money help, P04-S1–P04-S3 (preview job, reused); X-S1, X-S2, X-S3. Hooks: `use-invoice`, `use-payment-status`, `use-wallet-connect`, `use-scan`, `use-token-safety`, `use-quote`, `use-plan`, `use-quote-batch`, `use-pay-flow`, `use-pay-batch`, `use-submit`, `use-countdown`.

**Implementation notes**

- The bill is fetched in the Server Component (`lib/pay/server.ts`), which also decides `notFound()` and the Open Graph metadata; the flow is a client island fed the invoice as initial data.
- The flow's state machine already exists in `lib/pay/flow.ts` (single token) and `lib/pay/pay-batch.ts` (legs); the page renders its states and never adds new transitions.
- `?mint=` preselects the token after scan when it's among `options`; `?mint=plan` opens the dust plan. An unknown mint is ignored, never an error.
- Wallet provider and TanStack Query provider are mounted for this route group only, so the bundle cost stays off P05–P11.
- `robots: noindex`. Open Graph: amount and network for link unfurls.

---

## P03 — Receipt

| Field | Definition |
| --- | --- |
| Route | `/receipt/[id]` · `(public)` |
| Purpose | Prove an invoice was paid, verified on-chain by the server |
| Business objective | Show server-side verification (`V-P3`), the judges' "proof" moment |
| User objective | "Show me — and let me show others — that it's paid." |
| Flows | F6 |
| Permissions | Public |
| Networks | Both; explorer links use the invoice's cluster |

**Primary tasks**

1. Confirm the bill is paid and verified.
2. See what was paid, with what, and what the vendor received.
3. Check each transaction independently.
4. Keep or share the proof.

**Required data**

| Data | Endpoint |
| --- | --- |
| Status, network, fiat amount and currency, FX rate and scale, USDC target and received, overpay, `verifiedAt`, payments (mint, symbol, decimals, amount in, USDC delta, signature, status) | `GET /api/receipts/{id}` (server-rendered) |
| Destination and note (not on the receipt response) | `GET /api/pay/{id}` (same id) |

**Device needs**

- Phone: show the merchant the proof; share the link.
- Desktop: print or save; open each transaction in the explorer.

**Loading states:** server-rendered; a segment loading state names that the receipt is loading.

**Empty states:** a paid receipt always has payments; a receipt with none is treated as not paid.

**Error states**

| Condition | Told |
| --- | --- |
| `404` | P12 |
| Backend unreachable | P13 with retry |
| Copy refused | `RECEIPT_COPY.copyFailed` |

**Status states**

| `IntentStatus` | Behaviour |
| --- | --- |
| `PAID` | Full verified receipt |
| `OPEN` | Not paid yet; link back to P02 to pay |
| `PARTIAL` | Part paid; received and remaining (`lib/receipt/remaining.ts`); link back to P02 to pay the rest |
| `UNMATCHED` | Verification failed; not a receipt of payment |
| `EXPIRED`, `CANCELLED` | No receipt; the bill can't be paid |

Each payment carries its `PaymentStatus` label (`LEG_STATUS_MARKS`): `PENDING` Confirming, `CONFIRMED` Confirmed, `SHORT` Short, `UNMATCHED` Not matched, `DUPLICATE` Paid twice, `FAILED` Failed.

**Success states:** link copied (announced, `RECEIPT_COPY.linkCopied`); print produces a legible record including the attribution.

**Dependencies:** Sections P03-S1 Verification outcome, P03-S2 Amounts, P03-S3 Payments, P03-S4 Keep and share, P03-S5 Not-yet-paid routing; X-S1, X-S3.

**Implementation notes:** `lib/receipt/server.ts` fetches; times formatted in UTC with `RECEIPT_TIME_FORMAT`; `RECEIPT_METADATA` (noindex). A buyer arriving from P02 lands on a fully rendered page (no client fetch), so the proof is visible even with scripts disabled.

---

## P04 — Wallet preview

| Field | Definition |
| --- | --- |
| Route | `/preview` · `(public)` |
| Purpose | Show CoinGecko pricing and safety on any real mainnet wallet, read-only |
| Business objective | Make the long-tail data visible to judges whose devnet wallets can't show it (`V-G3`) |
| User objective | "Show me what this wallet holds and which tokens are safe to spend." |
| Flows | F5, H3, S2 |
| Permissions | Public |
| Networks | Mainnet only, read-only (`V-BR16`) |

**Primary tasks**

1. Look at a real wallet without connecting or signing anything.
2. See each token's value and whether it's safe to spend.
3. Understand why a token was flagged or left out.
4. See how that wallet would pay a bill of a given amount.

**Required data**

| Data | Endpoint |
| --- | --- |
| Tokens (priced, with safety level), excluded, total value, `scannedAt`, `source` | `POST /api/preview/scan` |
| Safety detail per token | `GET /api/tokens/{mint}/safety` |
| Plan for a given fiat amount | `POST /api/preview/plan` |
| Currencies for the plan amount | `GET /api/fx` |

**Device needs:** desktop is the main judging device (long lists, reading reasons); on phone, pasting an address and reading results must work without horizontal scrolling of data.

**Loading states:** scanning (the address being read is stated); per-token safety checks progress ("Checked N tokens"); planning.

**Empty states:** no address yet (sample wallet offered); wallet holds no priced tokens (`PREVIEW_COPY.empty`); unpriced tokens counted and left out (`unpricedCount`).

**Error states:** invalid address (`PREVIEW_COPY.invalid`, client check before any request); read failure (`PREVIEW_COPY.error`, retry); E-RATE_LIMITED with countdown; a single token's safety check failing (that token offers retry; the rest are unaffected).

**Success states:** priced list with total value and safety results; a plan result stating payable or short.

**Dependencies:** Sections P04-S1 Address entry, P04-S2 Holdings, P04-S3 Safety checks, P04-S4 Plan trial; P02-S5 (safety detail, reused); X-S1, X-S2, X-S3. Hooks: `use-preview-scan`, `use-preview-safety`, `use-token-safety`, `use-plan` (preview variant).

**Implementation notes:** the address lives in the URL (`?address=`) so a preview is shareable and survives reload; the sample is `PREVIEW_SAMPLE_ADDRESS`. Safety auto-checks the 10 most valuable tokens, two at a time (`lib/pay/safety-queue.ts`). No wallet provider is needed on this route.

---

## P05 — Sign in

| Field | Definition |
| --- | --- |
| Route | `/auth/login?next=` · `(auth)` |
| Purpose | Authenticate an account holder or admin |
| Business objective | Gate profile and admin pages |
| User objective | "Get into my account." |
| Flows | S5 |
| Permissions | Public; a signed-in visitor is redirected to their role home |
| Networks | — |

**Primary tasks:** sign in with email and password; get back to where I was going; reach registration if I have no account.

**Required data:** `POST /api/auth/login` via R1 `POST /api/session`.

**Device needs:** password managers and autofill work (`autoComplete` `username`, `current-password`); the keyboard submits.

**Loading states:** signing in; repeat submits ignored.

**Empty states:** none.

**Error states:** `401` → `INVALID_CREDENTIALS` (never says which field); validation (`EMAIL_REQUIRED`, `PASSWORD_REQUIRED`); throttled (`Retry-After`); network failure.

**Success states:** redirect to `next` when it is internal (`lib/utils/safe-next.ts`), otherwise the role home (P07).

**Dependencies:** Section P05-S1 Sign-in; X-S3. Action `lib/actions/sign-in.ts`; hook `use-login`.

**Implementation notes:** the session cookie is httpOnly and set only by R1; the bearer token never reaches client JavaScript.

---

## P06 — Register

| Field | Definition |
| --- | --- |
| Route | `/auth/register` · `(auth)` |
| Purpose | Create an account |
| Business objective | Grow registered users (KPI) |
| User objective | "Make an account." |
| Flows | S4 |
| Permissions | Public; signed-in visitors redirected |
| Networks | — |

**Primary tasks:** create an account with name, email and password (phone optional); be signed in straight away.

**Required data:** `POST /api/auth/register` via R2 `POST /api/register`.

**Device needs:** autofill for new passwords; phone keyboard for phone number.

**Loading states:** creating.

**Empty states:** none.

**Error states:** `409` → account exists, offer sign-in; password outside 8–72 (`V-BR21`); `SESSION_UNAVAILABLE` → created, sign in manually.

**Success states:** signed in and taken to P08.

**Dependencies:** Section P06-S1 Registration; X-S3. Hook `use-register`.

**Implementation notes:** schema composes the generated `RegisterDto` schema.

---

## P07 — Dashboard entry

| Field | Definition |
| --- | --- |
| Route | `/dashboard` · `(dashboard)` |
| Purpose | Route a signed-in user to their role home (empty route, Phase 3 §13) |
| Business objective | One entry for every account role |
| User objective | "Take me to my stuff." |
| Flows | H4, H5 |
| Permissions | Bearer |
| Networks | — |

**Primary tasks:** none; the page redirects.

**Required data:** session role (from the verified session token; falls back to `GET /api/users/me`).

**Device needs:** none.

**Loading, empty, success states:** none; server redirect.

**Error states:** no session → P05 with `next=/dashboard`; backend unreachable → P13.

**Dependencies:** none.

**Implementation notes:** `redirect()` in a Server Component; never renders.

---

## P08 — Profile and settings

| Field | Definition |
| --- | --- |
| Route | `/dashboard/settings` · `(dashboard)` |
| Purpose | Let an account holder see and change their profile and preferences |
| Business objective | Keep account data current |
| User objective | "Keep my details right." |
| Flows | H4, S6 |
| Permissions | Bearer; own profile only |
| Networks | — |

**Primary tasks:** review my details; change name, email, phone or bio; change my password; choose light, dark or device theme; sign out.

**Required data**

| Data | Endpoint |
| --- | --- |
| Profile | `GET /api/users/me` (Server Component) |
| Save profile | `PATCH /api/users/{id}` (own id) via `lib/actions/update-profile.ts` |
| Change password | **No endpoint** — `POST /api/users/me/password` (Phase 1 A4) via `lib/actions/change-password.ts` |
| Theme preference | Local only (`lib/theme`), no endpoint needed |

**Device needs:** autofill; editing on phone without losing unsaved changes.

**Loading states:** profile server-rendered; saving per form.

**Empty states:** optional fields (phone, bio) unset are stated as not set, not as errors.

**Error states:** `409` email taken; `403` (`OWN_PROFILE_ONLY`); session expired → P05 with `next`; password change → `PASSWORD_UNAVAILABLE` until the endpoint exists.

**Success states:** saved, announced; unsaved changes are never silently discarded on navigation.

**Dependencies:** Sections P08-S1 Profile details, P08-S2 Password, P08-S3 Appearance, P08-S4 Session; X-S3. Hooks `use-update-profile`, `use-change-password`, `use-logout`.

**Implementation notes:** copy exists in `lib/settings/constants.ts`. Mutations are Server Actions (project rule: authenticated mutations wrap `lib/actions/`).

---

## P09 — Users

| Field | Definition |
| --- | --- |
| Route | `/dashboard/users?offset=&limit=` · `(dashboard)` |
| Purpose | Let an admin see and manage users |
| Business objective | Operate the service (`V-R5`) |
| User objective | "Find a user and act on them." |
| Flows | H5, S7 |
| Permissions | Admin only |
| Networks | — |

**Primary tasks:** see users page by page; open one; create a user; (when the endpoint exists) find a user by name or email and narrow by role or status.

**Required data:** `GET /api/users?limit=&offset=` (Server Component); `POST /api/users` via `lib/actions/create-user.ts`. Search, filters and total count: **No endpoint** (Phase 3 IA-A3).

**Device needs:** desktop is the main device; on phone every user remains reachable and every action stays available (dropping a column never drops an action).

**Loading states:** list server-rendered; page change keeps the previous page until the next arrives.

**Empty states:** no users on this page (past the end) → back to the start; no users at all (impossible while an admin exists, handled anyway).

**Error states:** `403` → P12; `409` on create (email exists); validation on create.

**Success states:** user created, announced, list refreshed.

**Dependencies:** Sections P09-S1 User list, P09-S2 Create user, P09-S3 Find and narrow (No endpoint, specified); X-S3. Hook `use-create-user`.

**Implementation notes:** "Next page" is offered while a page returns `limit` rows; with no total, the last page is detected by a short page.

---

## P10 — User detail

| Field | Definition |
| --- | --- |
| Route | `/dashboard/users/[id]` · `(dashboard)` |
| Purpose | Let an admin read one user and change their role, status or existence |
| Business objective | Operate the service |
| User objective | "Fix this user's account." |
| Flows | S7 |
| Permissions | Admin only |
| Networks | — |

**Primary tasks:** read the user's record; change their role; change their status; delete them (not myself).

**Required data:** `GET /api/users/{id}`; `PATCH /api/users/{id}` (role, status); `DELETE /api/users/{id}`.

**Device needs:** destructive actions are deliberate on touch and keyboard alike.

**Loading states:** server-rendered; per-action busy states.

**Empty states:** optional fields unset stated as not set.

**Error states:** `404` → P12; `CANNOT_REMOVE_SELF` (the action is withheld for self, the message covers a race); `403` → P12.

**Success states:** change saved and announced; after delete, back to P09 with the deletion announced.

**Dependencies:** Sections P10-S1 User record, P10-S2 Role and status, P10-S3 Delete user; X-S3.

**Implementation notes:** delete requires a confirmation step naming the user; role and status changes are Server Actions that revalidate P09 and P10.

---

## P11 — Sign-up stats

| Field | Definition |
| --- | --- |
| Route | `/dashboard/stats?period=day|month|year` · `(dashboard)` |
| Purpose | Let an admin read sign-up totals and trend |
| Business objective | Track the registered-users KPI |
| User objective | "Are people signing up?" |
| Flows | H5, S7 |
| Permissions | Admin only |
| Networks | — |

**Primary tasks:** see the total for the current period; see how it changed over the last 7 days, 12 months or 5 years; switch period.

**Required data:** `GET /api/stats/users/total?period=&date=`; `GET /api/stats/users/series?period=`.

**Device needs:** the trend is readable as numbers on any device, not only as a picture.

**Loading states:** server-rendered per period; switching period keeps the previous data until the next arrives.

**Empty states:** zero sign-ups in the period is a real value (0), not an empty state; a series of all zeros is stated in words.

**Error states:** `403` → P12; backend unreachable → P13.

**Success states:** totals and series for the chosen period.

**Dependencies:** Sections P11-S1 Period, P11-S2 Period total, P11-S3 Trend; X-S3.

**Implementation notes:** any chart library is chosen through `stackcraft` at build time (`recharts` was removed with the UI restart, `docs/stack.md`); the series is always available as a data table equivalent.

---

## P12 — Not found (404)

| Field | Definition |
| --- | --- |
| Route | `app/not-found.tsx`; `notFound()` from P02, P03, P10 and admin gates |
| Purpose | Recover from an address that leads nowhere |
| Business objective | No dead ends |
| User objective | "Get me somewhere useful." |
| Flows | S9 |
| Permissions | Public |
| Networks | — |

**Primary tasks:** understand nothing is here; get home.

**Required data:** none.

**Device needs:** none specific.

**Loading, empty states:** none.

**Error states:** none.

**Success states:** the user leaves to P01.

**Dependencies:** Section P12-S1 Not-found recovery.

**Implementation notes:** an unknown bill uses `BILL_NOT_FOUND` copy rather than the generic `NOT_FOUND_TITLE`; status code 404 is returned.

---

## P13 — Server error (500)

| Field | Definition |
| --- | --- |
| Route | `app/error.tsx` per segment; `app/global-error.tsx` |
| Purpose | Recover from a render or backend failure |
| Business objective | No dead ends; no invented data (`V-BR19`) |
| User objective | "Try again or get out." |
| Flows | S9 |
| Permissions | Public |
| Networks | — |

**Primary tasks:** understand something broke; retry; get home.

**Required data:** none (`GET /api/health` is not called from an error boundary).

**Device needs:** none specific.

**Loading, empty states:** none.

**Error states:** the retry itself fails → the same page, announced.

**Success states:** retry renders the segment.

**Dependencies:** Section P13-S1 Error recovery.

**Implementation notes:** `ERROR_TITLE`, `ERROR_BODY`, `RETRY_LABEL`; the error digest is logged, never shown.

---

## Cross-cutting sections

| ID | Section | Pages |
| --- | --- | --- |
| X-S1 | Data attribution | P01, P02, P03, P04 (wherever a price, FX rate, wallet value or safety result appears, `V-BR17`) |
| X-S2 | Connection status (offline/online) | P01, P02, P04 |
| X-S3 | Live announcements | All pages with state changes |

## Omitted generic pages

From the seed's generic list, kept: Home (P01), Details (P02/P03 per invoice), Profile (P08), Role homes (H1–H5), Domain tool (P04 and the safety detail), Submission (P01), Authentication (P05, P06), Domain transaction (P02), Payment (P02), 404 (P12), 500 (P13). Omitted, with reasons, in Phase 3 IA-A5: Search, Browse, Saved, Compare, Messages, Notifications, Help Center.

## Assumptions

| ID | Assumption | Type |
| --- | --- | --- |
| PB-A1 | P03 reads destination and note from `GET /api/pay/{id}` because `ReceiptResponseDto` doesn't carry them | Design decision |
| PB-A2 | Change password is **No endpoint** (Phase 1 A4) | **No endpoint** |
| PB-A3 | User search, filters and total are **No endpoint** (Phase 3 IA-A3) | **No endpoint** |
| PB-A4 | The session token carries the role, so P07 and the admin gate read it without a backend call (confirmed in Phase 7 FA-A3) | Resolved |
