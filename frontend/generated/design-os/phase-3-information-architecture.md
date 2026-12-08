# Phase 3 — Information Architecture

*AnyPay Design OS · v1.0 · 5 Dec 2026 · Prev: [Phase 2](phase-2-experience-maps.md) · Next: [Phase 4](phase-4-page-blueprints.md)*

Structure and reachability only: which pages exist, how they relate, which route group owns them and who can reach them. Derived from the flows in [Phase 2](phase-2-experience-maps.md).

---

## 1. Sitemap

| ID | Route | Page | Route group | Access | Flows | Gen |
|---|---|---|---|---|---|---|
| P-01 | `/` | Invoice creator | `(public)` | Anyone | F-01 | G1 |
| P-02 | `/pay/[id]` | Checkout | `(public)` | Anyone with the link | F-02, F-05, F-06, F-07, F-08 | G1, G2 |
| P-03 | `/receipt/[id]` | Receipt | `(public)` | Anyone with the link | F-03, F-14 (view), F-18 | G1, G4, G5 |
| P-04 | `/l/[slug]` | Pay link | `(public)` | Anyone with the link | F-11 | G3 |
| P-05 | `/verify` | Receipt verifier | `(public)` | Anyone | F-18 | G5 |
| P-06 | `/signin` | Vendor sign-in | `(public)` | Anyone; redirects if signed in | F-09 | G3 |
| P-07 | `/ledger` | Ledger (vendor home) | `(vendor)` | Signed-in vendor | F-12, RH-V3 | G3 |
| P-08 | `/ledger/[id]` | Invoice detail | `(vendor)` | Owning vendor | F-12, F-14 | G3, G4 |
| P-09 | `/links` | Pay links | `(vendor)` | Signed-in vendor | F-10 | G3 |
| P-10 | `/settings/settlement` | Settlement settings | `(vendor)` | Signed-in vendor | F-13 | G4 |
| P-11 | `/statements` | Statements | `(vendor)` | Signed-in vendor | F-16 | G4 |
| P-12 | `/cash-out` | Cash out | `(vendor)` | Signed-in vendor | F-15 | G4 |
| P-13 | not found | 404 | root | Anyone | F-19 | G1 |
| P-14 | error | 500 / error boundary | root | Anyone | F-19 | G1 |

**Non-page endpoints served for external clients**

| ID | Path | Consumer | Gen |
|---|---|---|---|
| E-01 | `/actions.json` | Blink clients (X with a Blink extension, our checkout page) | G1 |
| E-02 | `/api/actions/pay/[id]` (GET, POST, OPTIONS) | Blink clients | G1 |
| E-03 | `/api/actions/l/[slug]` | Blink clients (pay links) | G3 |
| E-04 | Solana Pay transaction-request URL for the QR | Wallets | G1 |
| E-05 | Vendor resource behind HTTP 402 | Machine payers | G5 |
| E-06 | `/.well-known/anypay-receipt-key` | Receipt verifiers | G5 |

Hosting of E-01…E-03 (frontend domain vs backend domain) is an open decision (brief §10, 6 Dec). The behaviour is identical either way.

## 2. Navigation Hierarchy

```
(public)
├── /                     P-01   entry for vendors without a session, and for judges
├── /pay/[id]             P-02   entry by link/QR only; never listed
│   └── → /receipt/[id]   P-03   after verification
├── /l/[slug]             P-04   → creates intent → /pay/[id]
├── /verify               P-05
└── /signin               P-06   → /ledger (or the `next` target)

(vendor)                  requires session (G3)
├── /ledger               P-07   vendor home
│   └── /ledger/[id]      P-08
├── /links                P-09
├── /statements           P-11
├── /cash-out             P-12
└── /settings/settlement  P-10
```

Depth never exceeds two levels below a group root.

## 3. Role-Based Navigation

| Role | Reachable | Not reachable |
|---|---|---|
| Buyer (PER-B) | P-02, P-03, P-04 by link; P-05 | Every `(vendor)` route |
| Vendor without session (PER-V, G1) | P-01…P-06 | `(vendor)` → redirected to P-06 with `next` |
| Vendor with session (G3) | All | Another vendor's P-08 (404, never 403, to avoid confirming existence) |
| Judge (PER-J) | Same as vendor without session | — |
| Machine (PER-M) | E-05 only | All pages |
| Operator (PER-O) | Backend admin port only | No frontend admin pages |

## 4. Permissions

| Resource | Read | Write |
|---|---|---|
| Invoice (public projection) | Anyone with id | Created by anyone (G1); by the vendor's session (G3, linked to vendor) |
| Invoice (vendor projection: payer addresses, splits, refunds) | Owning vendor | Owning vendor |
| Quote | The checkout that created it | Server only |
| Payment status | Anyone with id | **Server only** (BR-4) |
| Receipt (public) | Anyone with id | Server only |
| Pay link | Public: active links by slug; vendor: own links | Owning vendor |
| Settlement rule, statements, cash-out | Owning vendor | Owning vendor |

Invoice and receipt IDs are unguessable (UUID v4); knowing the ID is the capability to view the public projection.

## 5. Content Taxonomy

| Concept | User-facing term | Internal term |
|---|---|---|
| A request for payment | **Invoice** (vendor) / **Bill** (buyer) | `PaymentIntent` |
| Reusable request | **Pay link** | `PayLink` |
| Locked price | **Price locked for 60 s** | `QuoteSnapshot` |
| A single on-chain transfer toward an invoice | **Payment** | `Payment` |
| Payment status | **Waiting / Received / Less than needed / Didn't match / Paid twice / Failed** | `PaymentStatus` PENDING / CONFIRMED / SHORT / UNMATCHED / DUPLICATE / FAILED |
| Proof | **Receipt** | `Receipt` |
| Token safety | **Safe to pay with / May cost more / Risky / Can't check** | `SafetyLevel` SAFE / CAUTION / RISKY / UNKNOWN |
| Routed premium (G2) | **Costs about X % more than the bill** | `premiumBps` |
| Status | **Waiting for payment / Partly paid / Paid / Didn't match / Expired / Cancelled** | `IntentStatus` OPEN / PARTIAL / PAID / UNMATCHED / EXPIRED / CANCELLED |
| Network | **Test mode (devnet) / Live (mainnet)** | `Network` DEVNET / MAINNET |
| Split (G4) | **Share** | `Split` |
| Off-ramp (G4) | **Cash out** | `OfframpOrder` |

## 6. Labeling Conventions

- Money is always shown with its currency: "₦25,000", "18.42 USDC", "1,203,551 BONK".
- Fiat, token and USDC amounts are each labelled with what they represent ("the bill", "you pay", "the seller receives"), so no amount is ambiguous.
- Statuses are sentences in plain words, never enum names.
- Network is always disclosed on every payment surface ("Test mode — no real money moves").
- Shortened addresses use first 4 + last 4 characters and always offer the full value for copy.
- Attribution wording: "Powered by CoinGecko API" or "On-chain data provided by GeckoTerminal", linked to `https://www.coingecko.com/en/api` (BR-9).

## 7. Cross-Linking

| From | To | Why |
|---|---|---|
| P-01 result | P-02 (own checkout), share URLs | Vendor can test the link |
| P-02 | P-03 | After verification; also when the invoice is already paid |
| P-03 | Solscan (network-aware), P-02 (if PARTIAL) | Proof; top-up |
| P-03 | P-05 (G5) | Verify independently |
| P-04 | P-02 | Each use becomes an invoice |
| P-07 | P-08, P-09, P-01 | Drill-down; create |
| P-08 | P-03, Solscan | Proof |
| Every data surface | CoinGecko API page | Attribution |

## 8. Search & Filtering Hierarchy

No global search. Filtering exists only on vendor collections:

| Page | Filters | Sort | URL state |
|---|---|---|---|
| P-07 Ledger | status, network, period, pay link | newest first (default), amount | `?status=&network=&from=&to=&link=` |
| P-09 Pay links | active / paused / archived | newest first | `?state=` |
| P-11 Statements | period | — | `?from=&to=` |

Filters live in URL params (shareable, back-button safe).

## 9. SEO Hierarchy

| Page | Indexable | Notes |
|---|---|---|
| P-01 | Yes | Title and description describe the product for judges and vendors |
| P-05 | Yes | |
| P-02, P-03, P-04 | **No** (`noindex`) | Contain amounts and addresses; capability URLs |
| P-06…P-12 | No | Private |
| Open Graph | P-02, P-04 provide a share preview naming the vendor label and fiat amount, so chat unfurls read clearly | |

## 10. Wayfinding

- Every page states which invoice or vendor it belongs to and which network it is on.
- Checkout always communicates the current step (choose token → price locked → confirming → done) and how to go back one step without losing the invoice.
- Vendor routes always offer a way back to the ledger.
- Browser back never resubmits a payment or creates an invoice (idempotency, BR-11).

## 11. Empty Routes

| Route | Empty condition | Behaviour |
|---|---|---|
| P-07 | No invoices yet | Explain what the ledger shows; offer to create the first invoice or link |
| P-09 | No pay links | Explain reusable links; offer to create one |
| P-11 | No receipts in the period | Say so; offer a different period |

## 12. Fallback Routes

| Case | Destination |
|---|---|
| Unknown invoice / receipt / slug | P-13 with a message that the link may be mistyped or removed |
| Another vendor's resource | P-13 (no existence leak) |
| `(vendor)` without session | P-06 with `next` param, validated as an internal path |
| Unhandled error | P-14 with a retry and a link home; error ID shown for support |
| Paid invoice opened at `/pay/[id]` | Redirect to P-03 |

## 13. Future Expansion

- New fiat currencies: add to the currency enum and FX request; no route change.
- New settlement assets: settlement asset becomes an intent attribute; routes unchanged.
- Teams (several wallets per vendor): `(vendor)` gains `/settings/team`; permissions table gains a role column.
- Webhooks for vendors' own systems: `/settings/webhooks` under `(vendor)`.
- Localised copy (Yoruba, Hausa, Igbo, Pidgin): locale segment added at the root without changing route semantics.

## Assumptions

- Omitted master-prompt example pages: Search, Browse, Saved, Compare, Messages, Notifications, Help Center, Profile — the domain has no catalogue to browse, no messaging, and help is inline. Notifications reappear as vendor webhooks under Future Expansion.
- Vendor "Profile" is folded into settings (display name lives with the vendor record).
