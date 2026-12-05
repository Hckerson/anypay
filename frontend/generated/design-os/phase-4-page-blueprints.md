# Phase 4 — Page Blueprints

*AnyPay Design OS · v1.0 · 5 Dec 2026 · Prev: [Phase 3](phase-3-information-architecture.md) · Next: [Phase 5](phase-5-section-blueprints.md)*

One functional blueprint per page in the [Phase 3](phase-3-information-architecture.md) sitemap. States describe what happens and what the user is told, never where it appears. Endpoint names refer to [Phase 7b](phase-7b-backend-architecture.md).

---

## P-01 — Invoice creator `/` (G1)

- **Purpose:** turn a fiat amount and a receiving wallet into a shareable, payable invoice.
- **Business objective:** first moment of value for vendors and the starting point of the judge's Definition of Done (BG-1, BG-3).
- **User objective:** "I want my customer to pay me ₦25,000 right now."
- **Primary tasks:** say how much and in which currency; say where the money goes; add a note for the buyer; get something to send.
- **Required data:** supported currencies (enum); live FX for the indicative USDC amount; network mode; (G3) vendor default currency and wallet.
- **Permissions:** anyone (G1); with a session, the invoice is linked to the vendor (G3).
- **Device needs:** mobile: create and share without leaving the phone, share via the OS share sheet; desktop: copy link, show the QR for a phone to scan.
- **Loading states:** FX loading → indicative USDC amount pending, creation still allowed (server converts at creation); creation in flight → further submits ignored.
- **Empty states:** n/a (a form).
- **Error states:** invalid wallet → "That doesn't look like a Solana wallet address"; amount out of range → the allowed range; FX down → creation refused with "We can't get today's rate — try again in a minute"; network error → retry keeps the same idempotency key.
- **Success states:** invoice created; link, QR and Blink are ready to share; the vendor is told the buyer will pay any token and the vendor receives USDC.
- **Dependencies:** IC-01, IC-02, IC-03, IC-04, IC-05, IC-31; `POST /api/invoices`; `GET /api/fx`.
- **Implementation notes:** form validated by a schema composed over the generated contract (`.extend`); submission via a Server Action in `lib/actions/` only once vendor sessions exist (G3), until then a client mutation against the public endpoint; idempotency key generated per form instance.

## P-02 — Checkout `/pay/[id]` (G1, G2)

- **Purpose:** let a buyer pay an invoice with any token they hold, at a locked price, with one signature.
- **Business objective:** the North Star happens here (verified payments); CoinGecko data is most visible here (BG-2).
- **User objective:** "Pay this bill with what I have, without getting burnt."
- **Primary tasks:** understand what I'm paying and to whom; connect my wallet; see which of my tokens can pay and what each costs; lock a price; pay; know it worked. Judges additionally: see real mainnet long-tail data.
- **Required data:** public invoice projection (label, note, fiat amount, USDC target, network, status); wallet connection state; ranked token list with safety and (G2) premium; quote (base units, expiry); payment status.
- **Permissions:** anyone with the invoice ID.
- **Device needs:** mobile: wallet deep-link (Phantom/Solflare in-app browsers), one-handed flow; desktop: browser extension wallets, QR to pay from phone.
- **Loading states:** invoice loading; scanning wallet ("Checking which of your tokens can pay…"); safety and cost arriving progressively for lower-ranked tokens; quote locking; confirming on Solana with elapsed time.
- **Empty states:** wallet holds nothing that covers the bill → closest balances and (G2) the top-up option; devnet wallet empty → faucet guidance (F-06).
- **Error states:** invoice not found → P-13; invoice already paid → redirect P-03; cancelled/expired invoice → say so, no payment possible; token unpriceable/unroutable → excluded with reason; quote expired → signing blocked, refresh offered; signature rejected → back to the locked quote; transaction failed → reason in plain words and retry; data provider down → F-19 message, no stale data.
- **Success states:** payment verified → P-03; PARTIAL → remaining amount and top-up path (G2).
- **Dependencies:** S-02.1…S-02.8; IC-06…IC-15; `GET /api/pay/{id}`, `POST /api/pay/{id}/scan`, `POST /api/pay/{id}/quotes`, `POST /api/pay/{id}/payments`, `GET /api/pay/{id}/status`, `POST /api/preview/scan`.
- **Implementation notes:** invoice read in a Server Component; wallet interaction and quote lifecycle are client islands; status via TanStack Query polling (2 s, backoff to 10 s, stops on terminal status); server owns expiry; `noindex`.

## P-03 — Receipt `/receipt/[id]` (G1, G4, G5)

- **Purpose:** permanent, shareable proof that an invoice was paid, verified on-chain.
- **Business objective:** closes JTBD-4; the vendor's trust anchor; the demo's payoff.
- **User objective:** buyer: "Proof I paid." Vendor: "Proof I got paid, and how much."
- **Primary tasks:** confirm it's paid; see what was paid and received; open the transaction on the explorer; (G4) see refunds; (G5) verify or share portable proof.
- **Required data:** receipt public projection: fiat amount + currency, FX at invoice creation, token paid + amount, USDC received, overpay, status, payment signatures, network, verified-at time, (G4) refunds and split summary, (G5) signed receipt token.
- **Permissions:** anyone with the ID; payer addresses shortened in the public projection.
- **Device needs:** mobile: share the receipt link; desktop: print-friendly.
- **Loading states:** receipt loading; receipt not yet written (verification in progress) → "Confirming on Solana" with live status.
- **Empty states:** n/a.
- **Error states:** not found → P-13; UNMATCHED → explains the mismatch with the transaction link; RPC down → shows stored proof (already verified) and notes live re-check unavailable.
- **Success states:** verified receipt with explorer link and attribution.
- **Dependencies:** S-03.*; IC-16, IC-17, IC-18; `GET /api/receipts/{id}`.
- **Implementation notes:** Server Component; immutable once PAID except refunds (G4) — cache with revalidation on refund events; `noindex`; Solscan link built from network + signature via a constant URL builder.

## P-04 — Pay link `/l/[slug]` (G3)

- **Purpose:** resolve a reusable link into a fresh invoice for this payer.
- **Business objective:** repeat payments without vendor effort (JTBD-6).
- **User objective:** "Pay this seller for this item" / "pay this seller an amount I agreed."
- **Primary tasks:** see who I'm paying and for what; (open amount) say how much; continue to pay.
- **Required data:** link public projection (vendor display name, label, fixed amount or open, currency, state).
- **Permissions:** anyone, active links only.
- **Device needs:** same as P-02.
- **Loading states:** resolving link; creating intent.
- **Empty states:** n/a.
- **Error states:** paused/archived → "This link isn't taking payments right now"; unknown slug → P-13; invalid open amount → allowed range.
- **Success states:** redirect to P-02 for the new intent.
- **Dependencies:** IC-02, IC-19; `GET /api/links/{slug}`, `POST /api/links/{slug}/invoices`.
- **Implementation notes:** per-visitor idempotency key in `sessionStorage` so refresh reuses the intent.

## P-05 — Receipt verifier `/verify` (G5)

- **Purpose:** let anyone check a portable receipt without trusting AnyPay's database.
- **Business objective:** proof that outlives the product (INV-12).
- **User objective:** "Is this receipt real?"
- **Primary tasks:** provide a receipt token or link; learn whether the signature is valid and the chain agrees.
- **Required data:** AnyPay public receipt key (E-06); RPC read access.
- **Permissions:** anyone.
- **Device needs:** paste on any device.
- **Loading states:** checking signature; checking chain.
- **Empty states:** nothing provided yet → explain what can be verified.
- **Error states:** malformed token; signature invalid; transaction not found; amounts disagree — each stated separately.
- **Success states:** valid on both counts, with the facts the receipt attests.
- **Dependencies:** IC-20; E-06.
- **Implementation notes:** verification runs client-side (signature) plus a public RPC-backed backend check, so the result does not depend on the receipt existing in AnyPay's DB.

## P-06 — Vendor sign-in `/signin` (G3)

- **Purpose:** prove control of a wallet to get a vendor session.
- **Business objective:** enable ledger, links and settlement (G3–G4) without accounts.
- **User objective:** "Let me see my payments."
- **Primary tasks:** connect my wallet; approve a sign-in message; continue where I was going.
- **Required data:** nonce + message (domain, purpose, issued-at, expiry); `next` target.
- **Permissions:** anyone; signed-in vendors are redirected.
- **Device needs:** mobile wallets that support message signing; desktop extensions.
- **Loading states:** requesting message; awaiting signature; verifying.
- **Empty states:** n/a.
- **Error states:** wallet lacks message signing; rejection; expired message → fresh one offered.
- **Success states:** session established → `next` or P-07.
- **Dependencies:** IC-06, IC-21; `POST /api/vendor-auth/nonce`, `POST /api/vendor-auth/verify`.
- **Implementation notes:** session cookie set by a Server Action (`lib/actions/`), verified with the existing JWT public-key flow; `next` validated as an internal path.

## P-07 — Ledger `/ledger` (G3)

- **Purpose:** the vendor's home: every invoice and its state.
- **Business objective:** retention; the vendor's daily tool (BG-4).
- **User objective:** "What's paid, what's pending, what needs me?"
- **Primary tasks:** see what needs attention (partly paid, didn't match); find an invoice; create a new invoice or link; follow live status changes.
- **Required data:** paginated vendor intents with status, fiat, USDC received, created/paid times, link; counts by status.
- **Permissions:** owning vendor.
- **Device needs:** mobile: quick status check; desktop: filter and review many.
- **Loading states:** first page loading; live update connection establishing (silent unless it fails).
- **Empty states:** see Phase 3 §11.
- **Error states:** session expired → P-06 with `next`; live updates unavailable → falls back to polling and says updates may lag.
- **Success states:** status changes arrive without reload.
- **Dependencies:** S-07.*; IC-22, IC-23; `GET /api/vendor/invoices`, `GET /api/vendor/events` (SSE).
- **Implementation notes:** Server Component for first page; TanStack Query for pagination and filters (URL params); SSE invalidates queries.

## P-08 — Invoice detail `/ledger/[id]` (G3, G4)

- **Purpose:** everything about one invoice for its owner.
- **User objective:** "What exactly happened with this order?"
- **Primary tasks:** see every payment toward it and the receipt; (G4) refund; cancel an unpaid invoice; re-share it.
- **Required data:** vendor projection: payments (signature, token, amount, delta, status), quote history, receipt, splits, refunds, full payer addresses.
- **Permissions:** owning vendor; others → P-13.
- **Device needs:** both: copy/share, open explorer.
- **Loading states:** detail loading; refund transaction preparing; refund confirming.
- **Empty states:** no payments yet → waiting, with share options.
- **Error states:** refund exceeds refundable; vendor USDC insufficient; cancel on a paid invoice refused.
- **Success states:** refund verified and recorded; cancellation confirmed.
- **Dependencies:** IC-24, IC-25; `GET /api/vendor/invoices/{id}`, `POST /api/vendor/invoices/{id}/cancel`, `POST /api/vendor/receipts/{id}/refunds`.
- **Implementation notes:** refund is vendor-signed client-side; status via the same verifier.

## P-09 — Pay links `/links` (G3)

- **Purpose:** create and manage reusable links and their Blinks.
- **User objective:** "One link per product I sell."
- **Primary tasks:** create a link (fixed or open amount); share it; pause, resume or archive it; see how many times it was paid.
- **Required data:** vendor's links with state, amount mode, uses, paid count.
- **Permissions:** owning vendor.
- **Device needs:** mobile share sheet; desktop copy.
- **Loading / empty / error / success:** list loading; empty per Phase 3 §11; slug taken → suggestion; state change confirmed.
- **Dependencies:** IC-26, IC-27; `/api/vendor/links` CRUD.
- **Implementation notes:** mutations via Server Actions; slug generated server-side by default, vendor may edit.

## P-10 — Settlement settings `/settings/settlement` (G4)

- **Purpose:** decide who receives what share of future payments.
- **User objective:** "Send 10 % of each sale to my supplier automatically."
- **Primary tasks:** add, change or remove recipients; know the shares add up; know which invoices it applies to.
- **Required data:** current rule; recipient cap; validation result.
- **Permissions:** owning vendor.
- **Loading / error / success:** saving; shares ≠ 100 % or too many recipients → reason; saved → applies to invoices created from now.
- **Dependencies:** IC-28; `GET/PUT /api/vendor/settlement-rule`.
- **Implementation notes:** basis points as integers; the vendor's own wallet always holds the remainder.

## P-11 — Statements `/statements` (G4)

- **Purpose:** period accounting in the vendor's currency.
- **Primary tasks:** pick a period; see totals; download CSV.
- **Required data:** totals by currency and status; CSV stream.
- **Loading / empty / error / success:** generating; no receipts in period; generation failed → retry; file downloaded.
- **Dependencies:** IC-23, IC-29; `GET /api/vendor/statements`.

## P-12 — Cash out `/cash-out` (G4)

- **Purpose:** move USDC toward naira through a provider.
- **Primary tasks:** see an indicative naira amount; start a cash-out; follow its status.
- **Required data:** provider availability and quote; vendor USDC balance; order status.
- **Error states:** provider unavailable → say so plainly; below provider minimum.
- **Dependencies:** IC-30; `OfframpProvider` (Phase 7b).
- **Implementation notes:** provider unselected (Phase 1 A4); page specifies behaviour only.

## P-13 — 404

- **Purpose:** honest dead end with a way forward.
- **Behaviour:** says the link may be mistyped, expired or removed; offers home; never reveals whether a vendor resource exists.

## P-14 — 500 / error boundary

- **Purpose:** recover from unexpected failure.
- **Behaviour:** plain apology, retry, link home, error ID (request ID from the backend) for support; never shows stack traces.

## Assumptions

- Omitted examples: Search, Browse, Saved, Compare, Messages, Notifications, Help Center, Profile, Submission (see [Phase 3](phase-3-information-architecture.md) Assumptions). The `{{DOMAIN_TOOL}}` (mainnet wallet preview) is a section of P-02, not a page, per the brief.
