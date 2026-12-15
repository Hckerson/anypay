# Phase 3 — Information Architecture

AnyPay Design OS · Version 1.0 · Generated 2026-12-12

Previous: [Phase 2 — Experience Maps](phase-2-experience-maps.md) · Next: [Phase 4 — Page Blueprints](phase-4-page-blueprints.md)

This phase turns the experience maps (F1–F6, H1–H5, S1–S9) into structure: which pages exist, how they relate, which route group each belongs to, and who can reach it. It describes structure and reachability only, never what a layout shows.

---

## Table of contents

1. Page registry
2. Sitemap
3. Navigation hierarchy
4. Role-based navigation
5. Permissions
6. Content taxonomy
7. Labeling conventions
8. Cross-linking
9. Search hierarchy
10. Filtering hierarchy
11. SEO hierarchy
12. Wayfinding strategy
13. Empty routes
14. Fallback routes
15. Future expansion strategy
16. Assumptions

---

## 1. Page registry

Page IDs are stable; Phases 4–9 cite them.

| ID | Page | Route | Route group | Access | Networks | Serves |
| --- | --- | --- | --- | --- | --- | --- |
| P01 | Invoice creation | `/` | `(public)` | Public | Devnet; mainnet when live | F1, F2, H1, S3, S8 |
| P02 | Checkout | `/pay/[id]` | `(public)` | Public | The invoice's network | F2, F3, F4, H2, S1, S2 |
| P03 | Receipt | `/receipt/[id]` | `(public)` | Public | The invoice's network | F6 |
| P04 | Wallet preview | `/preview` | `(public)` | Public | Mainnet, read-only | F5, H3, S2 |
| P05 | Sign in | `/auth/login` | `(auth)` | Public; signed-in users are sent to their home | — | S5 |
| P06 | Register | `/auth/register` | `(auth)` | Public; signed-in users are sent to their home | — | S4 |
| P07 | Dashboard entry | `/dashboard` | `(dashboard)` | Bearer | — | Routes to H4 or H5 (empty route, §13) |
| P08 | Profile and settings | `/dashboard/settings` | `(dashboard)` | Bearer | — | H4, S6 |
| P09 | Users | `/dashboard/users` | `(dashboard)` | Admin only | — | H5, S7 |
| P10 | User detail | `/dashboard/users/[id]` | `(dashboard)` | Admin only | — | S7 |
| P11 | Sign-up stats | `/dashboard/stats` | `(dashboard)` | Admin only | — | H5, S7 |
| P12 | Not found (404) | any unmatched route; `notFound()` | root | Public | — | S9 |
| P13 | Server error (500) | segment and global error boundaries | root | Public | — | S9 |

**Frontend route handlers** (not pages; listed in `lib/api-routes.ts` because the backend does not publish them):

| ID | Route | Job | Backend hop |
| --- | --- | --- | --- |
| R1 | `POST /api/session`, `DELETE /api/session` | Sign in and set the session cookie; sign out and clear it | `POST /api/auth/login` |
| R2 | `POST /api/register` | Register and set the session cookie | `POST /api/auth/register` |

**Why a standalone preview (P04)?** `TEAM_BRIEFING.md` §5 places the preview on the checkout. Phase 2 H3 gives the evaluator a home of their own, and `POST /api/preview/plan` takes a fiat amount rather than an invoice, so the preview does not need one. The preview job therefore lives at P04 *and* is reachable from P02 as the same section (Phase 5 reuse), so judges can find it from either.

**Why the dashboard routes (P07–P11)?** `lib/constants.ts` already names `/dashboard` as the protected prefix and `/dashboard/settings` as the profile route. Admin pages sit under the same prefix so one gate (`PROTECTED_ROUTE_PREFIXES`) covers them; the admin check is a second gate (§5).

## 2. Sitemap

```text
/                              P01 Invoice creation            public
├── pay/[id]                   P02 Checkout                    public
│   └── ?mint=<mint>|plan      preselects a token or the dust plan (TOKEN_PARAM, PLAN_CHOICE)
├── receipt/[id]               P03 Receipt                     public, noindex
├── preview                    P04 Wallet preview              public
├── auth/
│   ├── login                  P05 Sign in                     public  (?next=)
│   └── register               P06 Register                    public
├── dashboard                  P07 Dashboard entry             bearer → P08 or P09
│   ├── settings               P08 Profile and settings        bearer
│   ├── users                  P09 Users                       admin   (?offset=&limit=)
│   │   └── [id]               P10 User detail                 admin
│   └── stats                  P11 Sign-up stats               admin   (?period=day|month|year)
├── (not-found)                P12 404
└── (error)                    P13 500
```

## 3. Navigation hierarchy

Three tiers, decided by who the page is for, not by depth:

1. **Public tier** — P01, P02, P03, P04. Reachable without a session. P02 and P03 are reached by link (an invoice id), never by browsing; there is no index of invoices (Phase 1 A1).
2. **Account tier** — P05, P06 to enter; P07, P08 once signed in.
3. **Admin tier** — P09, P10, P11, reachable only with `UserRole.ADMIN`.

Movement between tiers:

- Public → account: from any public page, a way to sign in or register exists. Paying and invoicing never require it.
- Account → public: from any account page, a way back to invoice creation (P01) exists.
- Admin → account: an admin also reaches their own profile (P08).

## 4. Role-based navigation

| Role | Reachable pages | Lands on | Navigates between |
| --- | --- | --- | --- |
| Merchant (`V-R1`) | P01, P02, P03, P04 | P01 | P01 → P02 (share and watch) → P03 (once paid) |
| Buyer (`V-R2`) | P02, P03, P04 | P02 (by link) | P02 → P03 automatically on `PAID`; P02 ↔ P04 optional |
| Evaluator (`V-R3`) | P01–P04 | P04 | P04 → P01 (make a test invoice) → P02 → P03 |
| Account holder (`V-R4`) | Public tier, P05–P08 | P08 | P08 ↔ P01 |
| Admin (`V-R5`) | Everything | P09 | P09 ↔ P10, P09 ↔ P11, P08 |

## 5. Permissions

Mirrors the Backend Contract exactly. "Gate" is where the frontend enforces it; the backend enforces it again on every request.

| Page / handler | Access | Frontend gate | Backend guard | On failure |
| --- | --- | --- | --- | --- |
| P01–P04, P12, P13 | Public | None | None | — |
| P05, P06 | Public | Signed-in users redirected to their role home | None | — |
| R1, R2 | Public | Same-origin only | None | — |
| P07, P08 | Bearer | Middleware on `PROTECTED_ROUTE_PREFIXES` checks the session cookie and verifies it (`lib/utils/verify-session-token.ts`) | `bearer` | Redirect to P05 with `?next=` (`lib/utils/safe-next.ts` keeps it internal) |
| P09, P10, P11 | Admin only | Session check, then `role === ADMIN` in the Server Component | `bearer` + admin role | Non-admin: P12 (not found, never "forbidden", so the route's existence is not disclosed) |
| `PATCH /api/users/{id}` from P08 | Own id only | The form only ever sends the signed-in user's id | `OWN_PROFILE_ONLY`, `ADMIN_ONLY_FIELDS` | Message passed through in plain words |
| `DELETE /api/users/{id}` from P10 | Admin, not self | The action is withheld for the admin's own id | `CANNOT_REMOVE_SELF` | Same |

## 6. Content taxonomy

The domain's information, grouped by what it is (not where it appears):

| Type | Instances | Source | Lifetime |
| --- | --- | --- | --- |
| Invoice | one per `PaymentIntent` | `GET /api/pay/{id}` | Permanent |
| Share target | checkout link, Solana Pay request, Blink, action URL | `GET /api/pay/{id}/links` | Per invoice |
| Wallet holding | token option, excluded token | scan / preview | Per scan (`scannedAt`) |
| Safety result | level + reasons | `GET /api/tokens/{mint}/safety`, embedded in scan | Cached 10 min server-side |
| Quote | locked price for one wallet and token | `POST /api/pay/{id}/quotes` | 60 s |
| Plan | legs, short, dropped, skipped | `POST /api/pay/{id}/plan`, `POST /api/preview/plan` | Per request (`plannedAt`) |
| Payment | one per submitted quote | status, receipt | Permanent |
| Receipt | verified record | `GET /api/receipts/{id}` | Permanent |
| Market data | FX rates, limits | `GET /api/fx`, `GET /api/invoices/limits` | 15–30 s cache |
| Account | user profile | `GET /api/users/me`, `GET /api/users/{id}` | Permanent |
| Stats | totals, series | `GET /api/stats/users/*` | Per request |
| Attribution | CoinGecko / GeckoTerminal credit | `lib/constants.ts` | Static; travels with market data |

## 7. Labeling conventions

- **One word per concept, everywhere.** The user-facing word for `PaymentIntent` is **bill** on buyer-facing surfaces and **invoice** on merchant-facing surfaces; both refer to the same record and the switch follows the persona (existing copy: `BILL_COPY`, invoice creation copy). Never "intent".
- **The merchant is "the vendor"** on buyer-facing surfaces ("Vendor receives"), matching existing copy.
- **Statuses use their mapped labels**, never the raw enum: `INVOICE_STATUS_MARKS` (`lib/bill/constants.ts`), `LEG_STATUS_MARKS` (`lib/receipt/constants.ts`), `SAFETY_LABEL` (`lib/pay/picker-constants.ts`).
- **Networks:** "Devnet · test money" and "Mainnet" (`NETWORK_LABELS`).
- **Money:** fiat with its currency symbol and two decimals; USDC as "USDC" (`USDC_SYMBOL`); token amounts with the token's symbol, never base units.
- **Addresses:** shortened to 4 + 4 characters with an ellipsis (`ADDRESS_VISIBLE_CHARS`), always copyable in full.
- **Page titles:** `%s · AnyPay` (`TITLE_TEMPLATE`; `SITE_NAME` is still the starter's "App" and is corrected at build time, Phase 8).
- **No jargon:** never "swap", "route", "slippage", "lamports", "ATA" or "base units" in copy (Phase 1 principle 1). "Network fee", "one-time account setup" and "price held for" are the plain-word equivalents.

## 8. Cross-linking

| From | To | When |
| --- | --- | --- |
| P01 | P02 | After an invoice is created (the checkout link) |
| P01 | P04 | Always available ("see it on a real wallet") |
| P02 | P03 | Automatically on `PAID`; on demand for `PAID` invoices opened later |
| P02 | P04 | The preview job is reachable from checkout |
| P02 | Faucets (external) | Devnet invoices, when the buyer holds nothing payable (`DEVNET_FAUCETS`) |
| P02, P03 | Solscan (external) | Per payment signature (`lib/explorer.ts`) |
| P02, P03, P04, P01 | CoinGecko API (external) | Attribution link (`COINGECKO_API_URL`) |
| P03 | P02 | Receipt of an `OPEN` / `PARTIAL` invoice → back to pay |
| P04 | P01 | "Try paying a test bill" |
| P05 ↔ P06 | each other | No account / already have one |
| P09 ↔ P10 | each other | Open a user / back to the list keeping `page` |
| P09 ↔ P11 | each other | Admin home tier |
| Any account page | P01 | Back to the product |

External links open in a new tab and say so (`NEW_TAB_HINT`).

## 9. Search hierarchy

The product needs one search: **P09 user search** (admin), matching on name or email. `GET /api/users` accepts only `limit` and `offset`, so user search is a **No endpoint** need (§16 IA-A3). Until it lands, P09 pages through users in server order. When it lands, the query is debounced (`lib/hooks/use-debounced-search.ts`) and lives in the URL.

There is no invoice search (no invoice index) and no token search beyond the scan's server-ranked list.

## 10. Filtering hierarchy

| Page | Filter | Values | Source |
| --- | --- | --- | --- |
| P11 | Period | `day`, `month`, `year` | `Period` (`GET /api/stats/users/*?period=`) |
| P09 | Role (**No endpoint**) | `ADMIN`, `USER` | `UserRole`; `GET /api/users` has no role filter (IA-A3) |
| P09 | Status (**No endpoint**) | `ACTIVE`, `PENDING`, `SUSPENDED` | `UserAccountStatus`; no status filter (IA-A3) |

Filters live in URL params so a filtered view is shareable and survives reload. Client-side filtering of one fetched page is never presented as filtering the whole user base.

Server order is the default everywhere (`V-BR1`). The token list on P02 is never user-filtered or re-sorted: the server's ranking is the order. On P04 the user may re-sort the holdings table by column; server order stays the default (owner rows 84, 91).

## 11. SEO hierarchy

| Page | Indexed | Reason | Metadata |
| --- | --- | --- | --- |
| P01 | Yes | The product's front door | Title, description, Open Graph |
| P04 | Yes | Demonstrates the CoinGecko integration | Title, description |
| P02 | No | One-off, carries a wallet address and amount | `robots: noindex, nofollow`; Open Graph for link unfurls (amount and vendor, from `GET /api/pay/{id}`) |
| P03 | No | Personal financial record | `RECEIPT_METADATA.robots` (already `noindex`) |
| P05, P06 | No | Utility | `noindex` |
| P07–P11 | No | Behind auth | `noindex` |
| P12, P13 | No | — | — |

`robots.txt` disallows `/receipt/`, `/dashboard/`, `/auth/`. `/pay/` stays fetchable so link previews can read its Open Graph card; its `noindex` tag keeps it out of search (owner decision 14). A sitemap lists P01 and P04 only.

## 12. Wayfinding strategy

How users know where they are and get back:

- **Every page has a unique, descriptive document title** naming the page and, for P02/P03, the amount.
- **The current location is exposed to assistive technology** (`aria-current` on the active destination in any navigation).
- **A skip link** leads to the main content (`SKIP_LINK_LABEL`, `MAIN_CONTENT_ID`).
- **The flow position is always knowable on P02**: which step of F3/F4 the buyer is on (bill, connect, choose, price held, approving, sending, confirming, done) is announced as it changes (`lib/announce.ts`).
- **Return paths:** P03 → P02 for unpaid invoices; P10 → P09 keeps the list position; P05 returns to `next`; P12 and P13 always offer home.
- **The network is always knowable** on P01, P02, P03 and P04.

## 13. Empty routes

Routes that exist only to direct users elsewhere:

| Route | Behaviour |
| --- | --- |
| `/dashboard` (P07) | Server redirect: `ADMIN` → `/dashboard/users`; `USER` → `/dashboard/settings`; no session → `/auth/login?next=/dashboard` |
| `/pay` (no id) | Redirect to `/` |
| `/receipt` (no id) | Redirect to `/` |
| `/auth` | Redirect to `/auth/login` |

## 14. Fallback routes

| Situation | Fallback |
| --- | --- |
| Unknown route | P12 |
| `/pay/[id]` with an id the backend doesn't know (`404`) | P12 via `notFound()`, with the bill-not-found copy (`BILL_NOT_FOUND`) |
| `/pay/[id]` with a malformed id (`422`) | P12 |
| `/receipt/[id]` unknown | P12 |
| `/dashboard/users/[id]` unknown | P12 |
| Admin route as a non-admin | P12 |
| Render error in a segment | P13 at segment level; the rest of the page tree stays usable |
| Root layout error | Global P13 |
| Backend unreachable on a server-rendered page | P13 with retry; never a page built from cached or invented data (`V-BR19`) |

## 15. Future expansion strategy

| Future need | Where it slots in | Waits on |
| --- | --- | --- |
| Merchant invoice history | `/dashboard/invoices`, `/dashboard/invoices/[id]` in `(dashboard)` | Invoice ownership + list endpoint (Phase 1 A1) |
| Notifications | `/dashboard/notifications` | Notification endpoint (A2) |
| Invoice KPIs for admins | `/dashboard/stats` gains invoice and payment series | Stats endpoints (A5) |
| Cancel an invoice | An action on P02 for the merchant | Cancel endpoint + ownership (A6) |
| Help center | `/help` in `(public)` | Content owner; no endpoint needed |
| More currencies or networks | No new routes | Backend enum change only |

Every future route reuses an existing route group, so gates and layouts do not change.

## 16. Assumptions

| ID | Assumption | Type | Waits on |
| --- | --- | --- | --- |
| IA-A1 | The merchant and the buyer use the same checkout route; the merchant watches it rather than having a merchant-only view | Design decision | Invoice ownership would allow a merchant view |
| IA-A2 | Admin routes return not-found to non-admins rather than forbidden | Design decision | — |
| IA-A3 | `GET /api/users` takes `limit` and `offset` only (`DEFAULT_PAGE_SIZE` 20, `MAX_PAGE_SIZE` 100) and returns no total count. User search, role and status filters, and a total for "page X of Y" are **No endpoint** | **No endpoint** | A `q`, `role`, `status` query and a `total` in the users list response |
| IA-A4 | The Blink action and `actions.json` are served from the backend's domain | Assumption | Decision "Which domain serves `/api/actions` + `actions.json`" (`TEAM_BRIEFING.md` §10) |
| IA-A5 | Generic page examples omitted: Search (no searchable public index), Browse, Saved and Compare invoices (no invoice index), Messages (A3 in Phase 1), Notifications (Phase 1 A2), Help Center (no content owner yet; principle: guidance lives inside each flow) | Omission recorded | — |
