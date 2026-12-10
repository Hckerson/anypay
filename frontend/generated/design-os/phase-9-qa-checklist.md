# Phase 9 — Quality Assurance

*AnyPay Design OS · v1.0 · 5 Dec 2026 · Prev: [Phase 8](phase-8-implementation-roadmap.md) · Index: [DESIGN-OS-COMPLETE](DESIGN-OS-COMPLETE.md)*

Functional QA across the whole system. Visual quality is judged per page at build time (pagecraft). An item applies only when its feature is Scheduled or later in [Phase 8](phase-8-implementation-roadmap.md); Deferred items stay listed and are checked when their generation is built. A feature is **Verified** when every applicable item passes.

---

## A. Invariants (money correctness)

- [ ] QA-A01 INV-1: PAID only when Σ vendor USDC delta ≥ target (test with exact, +1, −1 minor unit)
- [ ] QA-A02 INV-2: payment signed after `expiresAt` is rejected by the server
- [ ] QA-A03 INV-3: no unpriced or unroutable token is selectable
- [ ] QA-A04 INV-4: no client request can change intent status (attempt via every public endpoint)
- [ ] QA-A05 INV-5: two concurrent verifications of the same intent write one receipt
- [ ] QA-A06 INV-6 (G2): every offered token carries a premium before selection
- [ ] QA-A07 INV-7 (G2): two payments with distinct references sum correctly
- [ ] QA-A08 INV-8 (G3): vendor endpoints reject sessions without a fresh signed nonce
- [ ] QA-A09 INV-9 (G4): split deltas sum to the received delta
- [ ] QA-A10 INV-10 (G4): refund above refundable is refused
- [ ] QA-A11 INV-11 (G5): web, QR, Blink and machine payments verify through the same service
- [ ] QA-A12 INV-12 (G5): portable receipt verifies with the public key + chain, DB offline
- [ ] QA-A13 `lib/money` property tests: rounding always in vendor's favour
- [ ] QA-A14 No `parseFloat`/`Number()` on token base units or minor units (grep both apps)
- [ ] QA-A15 BigInt fields serialised as strings in every response
- [ ] QA-A16 FX rate stored on the intent at creation and shown on the receipt
- [ ] QA-A17 Overpay recorded and shown; never treated as an error
- [ ] QA-A18 Verifier uses the BigInt post − pre delta helper on both networks; never `validateTransfer`

## B. Hackathon compliance

- [ ] QA-B01 No API keys or `.env` in git history (`git log -p | grep -i key` reviewed)
- [ ] QA-B02 No mocked or fabricated prices anywhere, including demo and fixtures shown in UI
- [ ] QA-B03 Attribution with brand-kit mark + link on wallet preview, token options, quote, receipt
- [ ] QA-B04 README: setup, `backend/.env.example`, the two frontend keys listed in the README (no frontend example file, by owner decision 5 Dec), CoinGecko endpoints + where used, Solana usage, 2–4 screenshots, built-during statement, credits
- [ ] QA-B05 Definition of Done achievable from README alone on a fresh browser
- [ ] QA-B06 Product leads with invoice → settle → verify, not the wallet scan
- [ ] QA-B07 No code or layout copied from the Builder Kit Wallet recipe
- [ ] QA-B08 Demo ≤ 3 min, public link
- [ ] QA-B09 Live URLs on Helius RPC, not public RPC
- [ ] QA-B10 Submitted once before 15 Dec 23:59 UTC

## C. Flow completeness (per Phase 2)

- [ ] QA-C01 F-01 creates an idempotent intent; double-submit returns the same one
- [ ] QA-C02 F-01 FX outage refuses creation with a clear message
- [ ] QA-C03 F-02 coverable tokens only, ranked safety → premium → value
- [ ] QA-C04 F-02 RISKY token requires acknowledgement
- [ ] QA-C05 F-02 no-wallet path gives install guidance
- [ ] QA-C06 F-02 nothing-covers path shows closest balances
- [ ] QA-C07 F-02 paid invoice redirects to receipt
- [ ] QA-C08 F-02 cancelled/expired invoice cannot be paid
- [ ] QA-C09 F-03 not-found-yet path waits honestly then explains
- [ ] QA-C10 F-03 PARTIAL shows shortfall
- [ ] QA-C11 F-03 UNMATCHED explains the mismatch
- [ ] QA-C12 F-03 duplicate payment flagged, not double-counted
- [ ] QA-C13 F-04 Blink pays end to end (from the checkout page's Blink panel; dial.to is paused)
- [ ] QA-C14 F-04 Blink errors link to the full checkout
- [ ] QA-C15 F-05 preview works on a real mainnet address and the sample
- [ ] QA-C16 F-05 preview never builds a transaction
- [ ] QA-C17 F-06 empty devnet wallet gets faucet guidance; re-scan on return
- [ ] QA-C18 F-07 expired quote blocks signing; refresh states the change
- [ ] QA-C19 F-07 wallet left open past expiry → server rejects
- [ ] QA-C20 F-08 (G2) top-up completes a PARTIAL intent
- [ ] QA-C21 F-09 (G3) SIWS: nonce single-use, expiry enforced
- [ ] QA-C22 F-10/11 (G3) paused link refuses payment; each use creates a new intent
- [ ] QA-C23 F-12 (G3) live status updates arrive; polling fallback works
- [ ] QA-C24 F-13 (G4) shares ≠ 100 % rejected
- [ ] QA-C25 F-14 (G4) refund verified and shown on receipt
- [ ] QA-C26 F-16 (G4) statement totals equal Σ receipts
- [ ] QA-C27 F-17 (G5) 402 → pay → retry → resource
- [ ] QA-C28 F-18 (G5) tampered receipt fails signature check
- [ ] QA-C29 F-19 each external outage shows the right message and no stale data
- [ ] QA-C30 Solana Pay QR pays from a mobile wallet

## D. State coverage (per Phase 4/5)

- [ ] QA-D01 Every page has loading, empty (where applicable), error and success states implemented
- [ ] QA-D02 Every section's Load/Err/Empty from Phase 5 implemented
- [ ] QA-D03 Progressive safety/premium loading per token
- [ ] QA-D04 Receipt before verification shows confirming state, not 404
- [ ] QA-D05 P-13 never leaks existence of vendor resources
- [ ] QA-D06 P-14 shows request ID, no stack trace
- [ ] QA-D07 Session expiry mid-vendor-flow returns to `next` after sign-in (G3)
- [ ] QA-D08 Network disclosure present on every payment surface
- [ ] QA-D09 Status sentences match Phase 3 taxonomy (no enum names in UI)
- [ ] QA-D10 Money always shown with currency

## E. Error handling

- [ ] QA-E01 Every backend error code maps to a plain message (S-X.3)
- [ ] QA-E02 `RATE_LIMITED` honours `retryAfter`; no tight retry loops
- [ ] QA-E03 Wallet rejection is non-alarming and recoverable
- [ ] QA-E04 Transaction simulation failure explained in plain words
- [ ] QA-E05 Insufficient balance after re-price detected before signing
- [ ] QA-E06 5xx responses sanitised by `HttpExceptionFilter`
- [ ] QA-E07 Unhandled client errors caught by error boundary
- [ ] QA-E08 Network errors on submit retry with the same idempotency key

## F. Loading behaviour & performance

- [ ] QA-F01 Checkout LCP ≤ 2.5 s mobile 4G
- [ ] QA-F02 Checkout first-load JS within budget (Phase 7 §16)
- [ ] QA-F03 Scan → first options ≤ 2 s p75
- [ ] QA-F04 Quote lock ≤ 1.5 s p75 (mainnet)
- [ ] QA-F05 Signature → receipt ≤ 15 s p75 (devnet)
- [ ] QA-F06 Wallet adapter UI and QR lazy-loaded
- [ ] QA-F07 `(vendor)` code absent from buyer bundles
- [ ] QA-F08 Status polling backs off and stops on terminal
- [ ] QA-F09 CoinGecko credits per checkout ≤ 12 (metric checked)
- [ ] QA-F10 Cache TTLs match Phase 7b §6
- [ ] QA-F11 Stage code never loads on checkout

## G. Accessibility (WCAG 2.2 AA)

- [ ] QA-G01 All inputs labelled; errors programmatically associated
- [ ] QA-G02 Token selector has radio-group semantics; arrows work
- [ ] QA-G03 Safety and premium conveyed in words, not colour alone
- [ ] QA-G04 Countdown announces at 30 s, 10 s, expiry only
- [ ] QA-G05 Disabled sign control exposes its reason
- [ ] QA-G06 Status transitions announced; focus moves to outcome
- [ ] QA-G07 Wallet chooser dialog traps and returns focus
- [ ] QA-G08 QR has a text alternative
- [ ] QA-G09 External links disclose new tab
- [ ] QA-G10 Target size ≥ 24×24 CSS px (2.5.8); 44 px on touch per pagecraft
- [ ] QA-G11 Focus visible and not obscured (2.4.11)
- [ ] QA-G12 No functionality requires dragging (2.5.7)
- [ ] QA-G13 Consistent help placement across pages (3.2.6)
- [ ] QA-G14 No redundant entry: amount/currency remembered within a flow (3.3.7)
- [ ] QA-G15 Sign-in does not require a cognitive test (3.3.8) — wallet signature satisfies it
- [ ] QA-G16 Contrast ratios meet AA (verified at build)
- [ ] QA-G17 Page titles unique and descriptive
- [ ] QA-G18 Landmarks and heading order valid on every page
- [ ] QA-G19 Reduced-motion preference respected
- [ ] QA-G20 Screen-reader pass (VoiceOver iOS + NVDA) on P-01 → P-03

## H. Responsiveness & devices

- [ ] QA-H01 P-01 → P-03 complete at 390 px and 1440 px
- [ ] QA-H02 Phantom in-app browser flow works (iOS + Android)
- [ ] QA-H03 Solflare in-app browser flow works
- [ ] QA-H04 Desktop extension flow (Phantom, Solflare)
- [ ] QA-H05 Deep link from mobile browser into wallet preserves the checkout URL
- [ ] QA-H06 Native share on mobile; clipboard fallback on desktop
- [ ] QA-H07 Numeric keypad for amounts on mobile
- [ ] QA-H08 No action lost at narrow widths

## I. Behavioural consistency

- [ ] QA-I01 Copy behaves identically everywhere (IC-05/IC-16)
- [ ] QA-I02 Status wording identical on checkout, receipt, ledger
- [ ] QA-I03 Same error code → same message everywhere
- [ ] QA-I04 Explorer links always network-correct
- [ ] QA-I05 Blink, QR and web checkout produce the same quote for the same token and moment
- [ ] QA-I06 Back button never resubmits or recreates

## J. Security

- [ ] QA-J01 Keys only on backend; frontend bundle grep clean (no Helius URL with `api-key`; RPC only via the proxy)
- [ ] QA-J02 Public endpoints throttled; preview tighter
- [ ] QA-J03 Destination rejects mints and program IDs
- [ ] QA-J04 Vendor resources scoped by owner (404 on mismatch)
- [ ] QA-J05 `next` redirect validated as internal path
- [ ] QA-J06 Actions CORS only on action routes
- [ ] QA-J07 SIWS message binds domain and purpose
- [ ] QA-J08 Receipt signing key separate from JWT keys (G5)
- [ ] QA-J09 Logs contain no keys, no full signatures of messages

## K. Scalability & operations

- [ ] QA-K01 Verification lock prevents double processing across instances
- [ ] QA-K02 Vercel Schedules sweep catches payments missed by polling
- [ ] QA-K03 Metrics: external call duration/outcome per service
- [ ] QA-K04 Request ID flows frontend → backend → logs
- [ ] QA-K05 Readiness checks DB and Redis
- [ ] QA-K06 Indexes on intent status, vendor+createdAt, payment status
- [ ] QA-K07 10k invoices/day load estimate within CoinGecko RPM (documented)

## L. Frontend readiness & developer experience

- [ ] QA-L01 `pnpm type-check`, `pnpm lint`, `pnpm contract:check` pass (frontend)
- [ ] QA-L02 Backend gate (type-check, lint, test, e2e, integration, openapi:check) passes
- [ ] QA-L03 No `Endpoint<unknown>` in the contract for AnyPay endpoints
- [ ] QA-L04 No inline routes, durations, enums or repeated copy (constants only)
- [ ] QA-L05 `lib/` contains no JSX
- [ ] QA-L06 No new dependency without stackcraft record and approval
- [ ] QA-L07 Each invariant has a named test

## M. SEO (public pages)

- [ ] QA-M01 `/` and `/verify` indexable with accurate title/description
- [ ] QA-M02 `/pay`, `/receipt`, `/l` are `noindex`
- [ ] QA-M03 Share previews for checkout and pay links read clearly in chat unfurls

## N. Cross-browser

- [ ] QA-N01 Chrome, Safari, Firefox, Edge (latest) desktop
- [ ] QA-N02 Safari iOS, Chrome Android
- [ ] QA-N03 Wallet in-app browsers (Phantom, Solflare)
- [ ] QA-N04 BigInt support confirmed in all targets (no polyfill needed for listed targets)

## O. Maintainability

- [ ] QA-O01 Files ≤ ~150 lines (backend rule) and one job each
- [ ] QA-O02 Feature folders own only their sections; shared moved to `common/`
- [ ] QA-O03 Design OS IDs referenced where a rule is enforced
- [ ] QA-O04 Phase 8 statuses updated as features land

---

**Count:** 155 items (A 18 · B 10 · C 30 · D 10 · E 8 · F 11 · G 20 · H 8 · I 6 · J 9 · K 7 · L 7 · M 3 · N 4 · O 4).
