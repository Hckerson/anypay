# Phase 9 — Quality Assurance

AnyPay Design OS · Version 1.0 · Generated 2026-12-12

Previous: [Phase 8 — Implementation Roadmap](phase-8-implementation-roadmap.md) · Next: [START_HERE.md](START_HERE.md) · Implementation: [IMPLEMENTATION_PROMPT.md](IMPLEMENTATION_PROMPT.md)

This phase reviews the whole system (Phases 1–8) and defines the checks every page must pass before its Phase 8 status moves from **Built** to **Verified**. QA here is functional; visual quality is judged when each page is built, with the owner.

Part A is the design-time review of this OS: it was run on 2026-12-12 and its results are recorded. Part B is the checklist each build runs (`Q-xxx` items).

---

## Table of contents

Part A — System review (run 2026-12-12)

1. Contract coverage
2. State coverage
3. Error handling coverage
4. Scope and rule audit

Part B — Build checklist

5. Accessibility (WCAG 2.2 AA)
6. Behavioural consistency
7. Responsiveness
8. Scalability
9. Performance
10. Loading behavior
11. Data integrity and money
12. Security and privacy
13. Frontend readiness
14. Developer experience
15. SEO readiness
16. Maintainability
17. Cross-browser and wallet compatibility
18. End-to-end scenarios
19. Pre-submission

---

# Part A — System review

## 1. Contract coverage

Every endpoint in the Backend Contract is used by a flow, or named as unused with a reason.

| Endpoint | Used by | Page / section |
| --- | --- | --- |
| `POST /api/invoices` | F1 | P01-S3 |
| `GET /api/invoices/limits` | F1, S3 | P01-S4 |
| `GET /api/fx` | F1, S3, F5 | P01-S4, P04-S4 |
| `GET /api/pay/{id}/links` | F2 | P01-S5, P02-S9 |
| `GET /api/pay/{id}` | F3, F6 | P02-S1, P03 (destination, note) |
| `GET /api/pay/{id}/status` | F3, F4 | P02-S2 |
| `POST /api/pay/{id}/scan` | F3 | P02-S4 |
| `GET /api/tokens/{mint}/safety` | S2, F5 | P02-S5, P04-S3 |
| `GET /api/tokens/{mint}/cost` | S2 | P02-S5 |
| `POST /api/pay/{id}/quotes` | F3 | P02-S7 |
| `POST /api/pay/{id}/payments` | F3, F4 | P02-S8 |
| `POST /api/pay/{id}/plan` | F4 | P02-S6 |
| `POST /api/pay/{id}/quotes/batch` | F4 | P02-S6, P02-S7 |
| `POST /api/rpc/{network}` | S1 | Wallet provider (P02) |
| `POST /api/preview/scan` | F5 | P04-S2 |
| `POST /api/preview/plan` | F5 | P04-S4 |
| `GET /api/receipts/{id}` | F6 | P03 |
| `GET /api/actions/pay/{id}` | F2 | P02-S9 (Blink rendered on the checkout) |
| `POST /api/actions/pay/{id}` | **Unused by the frontend** | Called by wallets and Blink clients when the Blink is used; the frontend renders the Blink's choices and hands off to the wallet via `actionUrl` |
| `GET /actions.json` | **Unused by the frontend** | Read by Blink clients at the serving domain's root |
| `GET /api/actions/icon.svg` | **Unused by the frontend** | Referenced by the action response for Blink clients |
| `GET /api/solana-pay/{id}`, `POST /api/solana-pay/{id}` | **Unused by the frontend directly** | Called by the wallet that scans `solanaPayUrl` (P01-S5, P02-S9) |
| `POST /api/auth/register` | S4 | P06 via R2 |
| `POST /api/auth/login` | S5 | P05 via R1 |
| `GET /api/users/me` | S6 | P08 |
| `PATCH /api/users/{id}` | S6, S7 | P08-S1, P10-S2 |
| `GET /api/users` | S7 | P09-S1 |
| `POST /api/users` | S7 | P09-S2 |
| `GET /api/users/{id}` | S7 | P10-S1 |
| `DELETE /api/users/{id}` | S7 | P10-S3 |
| `GET /api/stats/users/total` | S7 | P11-S2 |
| `GET /api/stats/users/series` | S7 | P11-S3 |
| `GET /api/health` | S8 | P01-S2, P02-S1 |
| Cron sweep, settlement, routing, verification | **Not a frontend surface** | Server-side only (Backend Contract) |

**Result:** every published endpoint is accounted for. ✅

**Every "Required data" item resolves to an endpoint** (Phase 4), except the needs listed as **No endpoint**:

| Need | Waits on | Phase 8 status |
| --- | --- | --- |
| A1 Merchant invoice history | Invoice ownership + list endpoint | Specified |
| A2 Notifications | Notification endpoint | Specified |
| A3 Messages | Not planned | Specified |
| A4 Change password with current password | `POST /api/users/me/password` | Specified |
| A5 Invoice and payment KPIs | Stats endpoints for intents and payments | Specified |
| A6 Cancel an invoice | Cancel endpoint | Specified |
| IA-A3 User search, filters, total | Query params and `total` on `GET /api/users` | Specified |

**Result:** ✅ every No-endpoint need is listed with the backend change it waits on.

## 2. State coverage

| Value set | Values | Defined in |
| --- | --- | --- |
| `IntentStatus` | `OPEN`, `PARTIAL`, `PAID`, `UNMATCHED`, `EXPIRED`, `CANCELLED` | Phase 2 §5; Phase 4 P02 and P03 status tables; Phase 5 P02-S2, P03-S1, P03-S5; Phase 6 Status label rules (`INVOICE_STATUS_MARKS`) |
| `PaymentStatus` | `PENDING`, `CONFIRMED`, `SHORT`, `UNMATCHED`, `DUPLICATE`, `FAILED` | Phase 2 §5; Phase 4 P03; Phase 5 P02-S2, P03-S3; Phase 6 (`LEG_STATUS_MARKS`) |
| `SafetyLevel` | `SAFE`, `CAUTION`, `RISKY`, `UNKNOWN` | Phase 2 S2; Phase 5 P02-S4, P02-S5, P04-S3; Phase 6 C14–C16 (`SAFETY_LABEL`) |
| Safety reason codes | `HONEYPOT`, `MINT_AUTHORITY`, `FREEZE_AUTHORITY`, `TOP_HOLDERS`, `LOW_SCORE`, `LOW_LIQUIDITY`, `VOLATILE`, `NO_DATA` | Phase 2 S2; Phase 5 P02-S5 |
| Excluded reasons | `NO_PRICE`, `NO_ROUTE`, `NOT_ON_NETWORK`, `NEEDS_SOL_FOR_FEES` | Phase 5 P02-S4, P04-S2 |
| Dust leg states | waiting, submitting, submitted, landed, failed (`LEG_STATUS`) | Phase 2 F4; Phase 6 C21 |
| `UserRole` | `ADMIN`, `USER` | Phase 3 §5; Phase 6 C43 |
| `UserAccountStatus` | `ACTIVE`, `PENDING`, `SUSPENDED` | Phase 2 S5; Phase 6 C43 |
| `Period` | `day`, `month`, `year` | Phase 6 C49 |
| `Network` | `DEVNET`, `MAINNET` | Every flow states its networks (Phase 2) |

**Result:** ✅ every value has a defined state; none is merged or renamed (labels map one to one). The Phase 5 coverage matrix is the section-level proof.

## 3. Error handling coverage

| Code | Recovery path (Phase 2) | Message rule (Phase 6) | Copy constant |
| --- | --- | --- | --- |
| `VALIDATION` | E-VALIDATION | ✅ | `PAY_ERROR_COPY.VALIDATION` + `FIELD_ERROR_COPY` |
| `NOT_FOUND` | E-NOT_FOUND | ✅ | `PAY_ERROR_COPY.NOT_FOUND`, `BILL_NOT_FOUND` |
| `INVOICE_NOT_PAYABLE` | E-INVOICE_NOT_PAYABLE | ✅ | `PAY_ERROR_COPY.INVOICE_NOT_PAYABLE` |
| `QUOTE_EXPIRED` | E-QUOTE_EXPIRED | ✅ | `PAY_ERROR_COPY.QUOTE_EXPIRED` |
| `PRICE_UNAVAILABLE` | E-PRICE_UNAVAILABLE | ✅ | `PAY_ERROR_COPY.PRICE_UNAVAILABLE` |
| `ROUTE_UNAVAILABLE` | E-ROUTE_UNAVAILABLE | ✅ | `PAY_ERROR_COPY.ROUTE_UNAVAILABLE` |
| `ROUTING_UNAVAILABLE` | E-ROUTING_UNAVAILABLE | ✅ | `PAY_ERROR_COPY.ROUTING_UNAVAILABLE` |
| `RPC_UNAVAILABLE` | E-RPC_UNAVAILABLE | ✅ | `PAY_ERROR_COPY.RPC_UNAVAILABLE` |
| `RATE_LIMITED` | E-RATE_LIMITED | ✅ | `PAY_ERROR_COPY.RATE_LIMITED` + `retryAfter` |
| `INSUFFICIENT_BALANCE` | E-INSUFFICIENT_BALANCE | ✅ | `PAY_ERROR_COPY.INSUFFICIENT_BALANCE` |
| `SIMULATION_FAILED` | E-SIMULATION_FAILED | ✅ | `PAY_ERROR_COPY.SIMULATION_FAILED` |
| `AMOUNT_TOO_SMALL` | E-AMOUNT_TOO_SMALL | ✅ | `PAY_ERROR_COPY.AMOUNT_TOO_SMALL` |
| `SPONSOR_UNAVAILABLE` | E-SPONSOR_UNAVAILABLE | ✅ | `PAY_ERROR_COPY.SPONSOR_UNAVAILABLE` |

**Result:** ✅ all 13 `PayErrorCode` values, all 5 `FieldErrorReason` values and wallet errors E-W1–E-W5 have a recovery path and a message rule.

## 4. Scope and rule audit

| Check | Result |
| --- | --- |
| No visual prescription in Phases 1–5, 8 (positions, containers, ranking, inventories) | ✅ grep audit run on every phase file; hits rewritten (see the manifest's **Changed**) |
| Phase 6 names element types only; Phase 7 names files only | ✅ |
| No data assumed that no endpoint returns | ✅ (P03 destination and note read from `GET /api/pay/{id}`, PB-A1) |
| No status, role or error code the backend does not define | ✅ |
| The frontend never computes price, ranking, safety or "paid" | ✅ (`V-BR1`; the receipt's remaining amount is a display subtraction of two backend values, SB-A4) |
| Every specified feature carries a Phase 8 status; none removed | ✅ |

---

# Part B — Build checklist

Each page runs the items that apply to it before moving to **Verified**. Items name the page (P), section (S), contract (C) or rule they prove. 160 items.

## 5. Accessibility (WCAG 2.2 AA)

- [ ] Q001 axe-core injected into the headless page reports no violations at 1440, light and dark (each remaining violation is named with a reason).
- [ ] Q002 Every page has one `<main>` and a skip link to it (C47); a page inside the shell never adds a second `<main>`.
- [ ] Q003 Every page has a unique, descriptive `<title>` (Phase 3 §12).
- [ ] Q004 Heading levels are sequential on every page.
- [ ] Q005 Every form control has a programmatic label; hints and errors are linked with `aria-describedby`.
- [ ] Q006 Field errors are announced and focus moves to the first invalid field on submit.
- [ ] Q007 Input is never lost after an error (3.3.7 Redundant entry).
- [ ] Q008 Sign-in supports password managers and paste (3.3.8 Accessible authentication); no cognitive test.
- [ ] Q009 Focus is always visible and never obscured by sticky content (2.4.11).
- [ ] Q010 Target size at least 24×24 CSS px (2.5.8); at least 44 px on touch (pagecraft Responsive).
- [ ] Q011 No status, safety level or error conveyed by colour alone (1.4.1).
- [ ] Q012 Text contrast ≥ 4.5:1, large text and UI components ≥ 3:1, in both themes.
- [ ] Q013 Content reflows at 320 CSS px with no two-dimensional scrolling except data tables (1.4.10).
- [ ] Q014 Text spacing overrides do not clip content (1.4.12).
- [ ] Q015 The price-hold countdown announces at 30 s and 10 s only, never every second (C19, `COUNTDOWN_ANNOUNCE_SECONDS`).
- [ ] Q016 Users can learn the remaining hold time on demand; time pressure is never hidden (Phase 1 principle 6).
- [ ] Q017 Quote expiry is announced, and signing is blocked with the reason stated.
- [ ] Q018 Flow step changes on P02 are announced politely; payment failures assertively (C45).
- [ ] Q019 The risky-token confirmation traps focus, has an accessible name and description, and returns focus to the token on close (C16).
- [ ] Q020 The delete-user confirmation starts focus on cancel (C44).
- [ ] Q021 Token choice is operable with arrow keys as one group (C14).
- [ ] Q022 Safety detail disclosure has `aria-expanded` and controls the detail it reveals (C15).
- [ ] Q023 Leg progress exposes each leg's state as text (C21).
- [ ] Q024 The QR code has a text alternative and the same request is available as a link (C08).
- [ ] Q025 Copy actions announce success and failure (C09).
- [ ] Q026 External links say they open in a new tab (C10, `NEW_TAB_HINT`).
- [ ] Q027 Reduced motion is respected everywhere; nothing essential depends on motion.
- [ ] Q028 Data tables (holdings, payments, users, stats series) have captions and header associations.
- [ ] Q029 The stats trend is available as a data table (P11-S3).
- [ ] Q030 Offline and back-online notices are announced (C46).
- [ ] Q031 Language of the page is set (`lang`).
- [ ] Q032 Screen-reader pass on P02 with VoiceOver (Safari, iOS) and NVDA or VoiceOver (Chrome) covering F3 end to end.

## 6. Behavioural consistency

- [ ] Q033 The same status maps to the same label everywhere (`INVOICE_STATUS_MARKS`, `LEG_STATUS_MARKS`, `SAFETY_LABEL`).
- [ ] Q034 Every `PayErrorCode` shows the same copy and offers the same action wherever it arises (`PAY_ERROR_COPY`, `PAY_ERROR_ACTION`).
- [ ] Q035 Copy to clipboard behaves the same on P01, P02, P03 (C09).
- [ ] Q036 Addresses are shortened the same way everywhere and copyable in full.
- [ ] Q037 Money is formatted by one formatter per kind (fiat, USDC, token) from `lib/money.ts`.
- [ ] Q038 Network is named with `NETWORK_LABELS` everywhere.
- [ ] Q039 Retry-after countdowns behave the same on every throttled request (C27).
- [ ] Q040 Every submit ignores repeat activation while busy.
- [ ] Q041 "Bill" on buyer surfaces and "invoice" on merchant surfaces, never "intent" (Phase 3 §7).
- [ ] Q042 No jargon appears in copy (swap, route, slippage, lamports, ATA, base units).
- [ ] Q043 Attribution appears with every price, FX rate, wallet value and safety result (X-S1, `V-BR17`).

## 7. Responsiveness

- [ ] Q044 390 px and 1440 px are separate compositions, each reviewed with the owner (pagecraft).
- [ ] Q045 Dropping a column never drops an action (P09, P03-S3, P04-S2).
- [ ] Q046 Hover-only affordances have a touch fallback.
- [ ] Q047 P02 works inside the Phantom and Solflare in-app browsers on iOS and Android.
- [ ] Q048 P02 opened in a mobile browser without a wallet offers "open in wallet app" (C25).
- [ ] Q049 The amount entry brings up a numeric keyboard on phones (C02).
- [ ] Q050 Orientation is not locked.
- [ ] Q051 The price hold stays perceivable after returning from the wallet app.

## 8. Scalability

- [ ] Q052 Status polling stops at a terminal status or after `LANDING_TIMEOUT_MS`; it never runs on hidden tabs faster than 2 s.
- [ ] Q053 Scan and plan requests are never fired automatically more than once per user action.
- [ ] Q054 The plan throttle (4/min) is respected: the frontend never retries a `429` before `retryAfter`.
- [ ] Q055 Preview safety checks run two at a time and ten automatically (`PREVIEW_SAFETY_*`).
- [ ] Q056 FX and limits are cached per `QUERY_DEFAULTS` and shared between P01 and P04.
- [ ] Q057 Users list requests stay within `MAX_PAGE_SIZE` (100).
- [ ] Q058 A wallet with hundreds of tokens renders the preview without blocking input (long lists are virtualised or paged, decided at build time).

## 9. Performance

- [ ] Q059 LCP < 2.5 s on P01, P02, P03, P04 (headless, throttled mobile profile).
- [ ] Q060 CLS < 0.1 on every page, including when scan results arrive.
- [ ] Q061 INP < 200 ms on token choice, countdown and form entry.
- [ ] Q062 The wallet adapter and QR code bundle load only on routes that need them (Phase 7 §16).
- [ ] Q063 P02's bill and P03's receipt are server-rendered; no client waterfall before the bill is visible.
- [ ] Q064 Token logos use `next/image` with known `remotePatterns` and explicit sizes.
- [ ] Q065 No unused dependency is shipped (bundle check against `docs/stack.md`).
- [ ] Q066 Fonts are self-hosted with no layout shift.

## 10. Loading behavior

- [ ] Q067 Every async action has a busy state that names what is happening (Phase 4 loading tables).
- [ ] Q068 Stale results are never shown as current while a new scan runs.
- [ ] Q069 The previous page or period stays visible until the next arrives (P09, P11).
- [ ] Q070 Segment `loading.tsx` states name what is loading.
- [ ] Q071 The checkout link is available immediately after create, before share targets load (P01).
- [ ] Q072 Reconnecting a wallet says so instead of showing "connect".

## 11. Data integrity and money

- [ ] Q073 All amounts travel and are compared as integer strings or `BigInt`; no floating-point money (`V-BR2`).
- [ ] Q074 The USDC equivalent on P01 is labelled as an indication; the invoice's `usdcTargetMinor` comes from the server.
- [ ] Q075 The frontend never re-sorts or filters the checkout (P02) scan options; `suggestedIndex` is the default choice. On P04, server order is the default and the holdings table may be re-sorted by column only by the user (`V-BR1`, owner row 91).
- [ ] Q076 A payment is shown as paid only when `GET /api/pay/{id}/status` returns `PAID`.
- [ ] Q077 `PARTIAL` shows `remainingMinor` from the server and never issues a paid receipt.
- [ ] Q078 `UNMATCHED` is never described as paid.
- [ ] Q079 Overpay shows on the receipt from `overpayMinor` only.
- [ ] Q080 Every invoice create sends an `Idempotency-Key`, reused on retry of the same attempt.
- [ ] Q081 Submitting the same quote twice returns the original payment and shows one payment.
- [ ] Q082 A `DUPLICATE` payment is shown as paid twice and is not double-counted.
- [ ] Q083 An expired quote cannot be signed; `QUOTE_EXPIRED` on submit leads to a new price.
- [ ] Q084 The countdown uses the server clock, not the device clock (`lib/server-clock.ts`).
- [ ] Q085 Fee cover shows the reimbursement as its own amount, from `reimbursementUsdcMinor`.
- [ ] Q086 One-time account setup shows from `createsAccounts` and `rentLamports` only.
- [ ] Q087 A dust plan offers payment only when `payable` is true.
- [ ] Q088 Later legs are never submitted before the previous leg lands.
- [ ] Q089 With fee cover on devnet, SOL is left out with `PLAN_SPONSORED_SOL_TEXT`.
- [ ] Q090 FX or CoinGecko down never falls back to cached or invented prices (`V-BR19`).
- [ ] Q091 Limits come from `GET /api/fx` or `GET /api/invoices/limits`, never constants (`V-BR3`).
- [ ] Q092 The note is limited to 140 characters on the client and the server's answer wins.
- [ ] Q093 Mainnet is offered on P01 only while `liveEnabled` is true.
- [ ] Q094 The preview never requests a signature or connects a wallet.

## 12. Security and privacy

- [ ] Q095 The bearer token is only in an httpOnly cookie; never in client JavaScript or `localStorage`.
- [ ] Q096 `next` redirects accept internal paths only (`lib/utils/safe-next.ts`).
- [ ] Q097 Admin routes return 404 to non-admins and to signed-out users after redirect (Phase 3 §5).
- [ ] Q098 Server Actions re-check the session and validate input with a contract-derived schema.
- [ ] Q099 No API key or secret in any `NEXT_PUBLIC_*` variable or in the client bundle.
- [ ] Q100 P02, P03, P05–P11 are `noindex`; `robots.txt` disallows them.
- [ ] Q101 The wallet adapter talks only to `POST /api/rpc/{network}`.
- [ ] Q102 The signed transaction's fee payer is checked before submit with fee cover (`FEE_PAYER_CHANGED`).
- [ ] Q103 Error digests are logged, never shown.
- [ ] Q104 External links use `rel="noopener noreferrer"`.
- [ ] Q105 The delete action is withheld for the admin's own account.

## 13. Frontend readiness

- [ ] Q106 Every page's route exists at its Phase 7 path and route group.
- [ ] Q107 Every page uses the providers its layout mounts and no others.
- [ ] Q108 Every hook marked "to add" in Phase 7 exists and is tested.
- [ ] Q109 Every Phase 5 state of the page is reachable and was checked.
- [ ] Q110 Every Phase 6 contract the page uses meets its Keyboard, ARIA and Error rows.
- [ ] Q111 Empty routes redirect per Phase 3 §13.
- [ ] Q112 Fallback routes resolve per Phase 3 §14.
- [ ] Q113 `SITE_NAME` and `SITE_DESCRIPTION` are AnyPay's, not the starter's.
- [ ] Q114 The visual concept for the page was approved by the owner and logged in `docs/owner-decisions.md`.

## 14. Developer experience

- [ ] Q115 `pnpm type-check` passes.
- [ ] Q116 `pnpm eslint <touched files>` passes; no rule disabled inline without a reason.
- [ ] Q117 `pnpm vitest related <touched files> --run` passes.
- [ ] Q118 New lib logic has a colocated `.test.ts`.
- [ ] Q119 New copy and constants used twice live in `lib/<feature>/constants.ts`.
- [ ] Q120 New dependencies have a `docs/stack.md` row and owner approval.
- [ ] Q121 `pnpm contract:check` passes after any backend change.

## 15. SEO readiness

- [ ] Q122 P01 and P04 have a title, description and Open Graph metadata.
- [ ] Q123 P02 has Open Graph metadata (amount, network) for link unfurls and is `noindex`.
- [ ] Q124 The sitemap lists P01 and P04 only.
- [ ] Q125 Canonical URLs use `SITE_URL`.
- [ ] Q126 P12 returns status 404; P13 returns 500.

## 16. Maintainability

- [ ] Q127 Pages compose `lib/` logic and add no state transitions of their own.
- [ ] Q128 No hardcoded route, duration, enum or repeated copy in a page.
- [ ] Q129 A pattern used twice lives in `components/common` or a feature folder, not in a page.
- [ ] Q130 Every UI element sits in a pagecraft layer and meets its Baseline.
- [ ] Q131 Request and response types come from `@/lib/contract`; `lib/contract/` is unedited.
- [ ] Q132 No Radix or React Aria import (lint).
- [ ] Q133 Phase 8 statuses are updated for every item the change touched.

## 17. Cross-browser and wallet compatibility

- [ ] Q134 Chrome, Safari, Firefox and Edge (current versions) on desktop.
- [ ] Q135 Safari on iOS and Chrome on Android.
- [ ] Q136 Phantom extension and app; Solflare extension and app.
- [ ] Q137 A wallet on the wrong cluster gets a clear network message (S1).
- [ ] Q138 Clipboard fallback works where the Clipboard API is refused (`COPY_FAILED`).
- [ ] Q139 Print of P03 is legible in Chrome and Safari and includes the attribution.

## 18. End-to-end scenarios

- [ ] Q140 Devnet: create ₦25,000 → pay with devnet SOL → `PAID` → receipt with a Solscan link.
- [ ] Q141 Devnet: pay with devnet USDC with fee cover on; reimbursement line shown.
- [ ] Q142 Devnet: dust plan with two legs → both land → `PAID`.
- [ ] Q143 Devnet: let the quote expire, then get a new price and pay.
- [ ] Q144 Devnet: decline in the wallet, then approve while the price still holds.
- [ ] Q145 Devnet: underpay to reach `PARTIAL`, then pay the rest.
- [ ] Q146 Preview: sample wallet → 10 safety results → check next 10 → plan trial for ₦25,000.
- [ ] Q147 Preview: invalid address rejected before any request.
- [ ] Q148 Open an `EXPIRED`, a `CANCELLED` and a `PAID` invoice on P02; each states why it can't be paid.
- [ ] Q149 Open an unknown invoice id → P12 with bill-not-found copy.
- [ ] Q150 Throttle a plan request → retry-after countdown → retry succeeds.
- [ ] Q151 Register → profile → edit → sign out → sign in with `next`.
- [ ] Q152 Admin: list → open user → change status → delete another user; own delete withheld.
- [ ] Q153 Admin: stats day, month, year.
- [ ] Q154 Non-admin opening `/dashboard/users` → P12.
- [ ] Q155 Go offline mid-flow on P02 → told; back online → notice; no automatic payment retry.
- [ ] Q156 Mainnet (when `liveEnabled`): one swap payment with a non-USDC token reaches `PAID`.

## 19. Pre-submission

- [ ] Q157 Fresh-browser Definition of Done run on the live URLs (`TEAM_BRIEFING.md` §12).
- [ ] Q158 README has 2–4 screenshots from the live backend; no mocked data in any frame.
- [ ] Q159 Attribution with the Brand Kit logo and link on P01, P02, P03, P04.
- [ ] Q160 Every headless browser and dev server started for QA is closed (`pgrep -f -- --headless=new` prints nothing).
