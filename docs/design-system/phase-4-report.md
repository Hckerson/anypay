# Phase 4 report: page layouts and the settle seam

Branch `cage4d/design-system`, not pushed. `origin/hckerson/development` was `a4e443e` at the start of the phase and again before the last commit.

Viewer: `docs/design-system/viewer/phase-4.html` (not committed). It holds:
- the four moments at full and quarter speed
- before and after for each page at 1440 and 390, light and dark
- the receipt in print
- the loading state

## Commits

| # | Commit | What changed on the page |
| --- | --- | --- |
| 0 | `981ab65` loading has its own look | Loading buttons keep a full-strength label and show a progress track inside the button. They carry `aria-busy` and a screen-reader status. Under reduced motion the track is static. DECISIONS: Q10 signed off, Q11 recorded. |
| 1 | `fc093df` landing | See the landing list below this table. |
| 2 | `b00f3c0` preview | Hero band on the lit field, with the heading on the display role and the read-only note as a pill. Holdings get Linear precision: border-token hairlines, tighter rows and the muted text role. Also fixes the narrow layout (see below the table). |
| 3 | `419ba3c` checkout | A thin lit band at the top only. Payment progress and the share card sit on solid card surfaces. The seam above the bill is a three-step stepper (open, part paid, paid), read from the status the page already has. |
| 4 | `d1c834b` receipt | A paper sheet with text ink, slate secondary text and no gradient. The settle seam sits under the header, joined when the stamp is the paid tone, with the PAID stamp on it. `@media print` gives A4 and Letter margins and black ink on white paper, and hides the lit field and dev overlay. Also fixes the loading jump (see below the table). |
| 5 | `035381e` auth | Calm centred card on the public radius, with the brand row and one faint band. **Now superseded:** the pages were deleted in `1df3536`. |
| — | `1df3536` wallet-only auth | **Outside Phase 4, owner decision** (see the next section). |
| 6 | (none) | Dashboard tuning **skipped**: the dashboard is off the public site after `1df3536`. |
| 7 | `0ead767` the four moments | See "The four moments" below. |

The landing commit (`fc093df`) makes these changes:
- a brand row, with the mark and wordmark linking home
- a display heading as a two-tone lead pair (new copy keys; the sentence is unchanged)
- the lit field behind the hero column only
- the invoice form on a paper card with the seam along its top edge
- a three-beat "How it works" strip, with every line taken from the README and no numbers

Fixes to problems that were already there:
- **Preview, narrow layout.** The `hb-crypto` style strings built their container variants with `${NARROW}`/`${TINY}` interpolation. Tailwind can't see interpolated classes, so the wallet dashboard never collapsed below 760 px. The variants are now written literally, and at 390 the rail moves to the top and the cards stack.
- **Receipt, loading jump.** The skeleton was much shorter than the sheet, so the footer jumped when the receipt loaded (CLS 0.088 at 1440). The skeleton now matches the real section heights, and CLS is 0.

## Wallet-only auth (`1df3536`, outside Phase 4)

The owner decided that demoers and judges sign in only with a Solana wallet. This changes routes and auth behaviour, so it is its own commit for Hckerson to take or drop.

- **Deleted:** `/auth/login`, `/auth/register` and their layout. Both URLs now return 404.
- **Redirects:**
  - a signed-out visit to `/dashboard` (proxy, dashboard layout and entry) goes to `/` instead of a sign-in page
  - a 401 in the browser and signing out also go to `/`
  - the settings "sign in again" target is `/`
- **Footer:** Sign in and Register are gone, and Contact moved to Resources. No public page links to `/auth/*` or `/dashboard` (checked on `/`, `/preview`, checkout and receipt).
- **Dev:** under `next dev`, the local session still opens the dashboard.
- **Left in place, unused,** so the change is easy to revert:
  - the sign-in and register components
  - `lib/ui/auth-card.ts`
  - `lib/auth/*`
  - the backend email/password endpoints
- **Tests:** the proxy tests now expect the home redirect.

## The four moments (`0ead767`)

All four are built on the settle seam (DIRECTION §5). They are CSS-only except the receipt stamp, which keeps its existing `motion` spring.

| Moment | Trigger | Motion | Reduced motion |
| --- | --- | --- | --- |
| Landing opening (first impression) | Page load, once | 12 segments drift in from the centre outward and join. 900 ms settle, 45 ms steps, done by 1.15 s. | 120 ms fade |
| Checkout steps | Only a change in the existing payment status | Scale and opacity transition on the segments | 120 ms opacity only |
| Receipt stamp (earned) | The page loads already paid, or the status changes to paid | The seam closes (900 ms), then the stamp lands after 0.55 s on a spring. Total about 1.1 s. | 120 ms fade; stamp 200 ms fade, no delay |
| Price hold | The existing countdown | A green hold seam drains linearly in real time (1 s linear per tick), beside the existing meter and its "runs out soon" note | No transition; steps each second |

Presets filled on first use:
- `--durations-signature-settle` 900ms
- `--timing-functions-hold` linear
- a new `--durations-hold-tick` 1000ms

The `panel-swap`, `count` and `--spacing-20` slots stay empty.

To record the checkout stepper and the price hold without a wallet, `/design` (dev only) has a new Settle seam section. It holds the static states, a stepper you advance by hand, and the hold timer with its seam. It shows no prices.

## Files touched

"Hckerson's section" means a page section, feature, layout or route, or its style module. "Design system" means shared tokens, utilities, UI primitives or the dev `/design` page.

| File | Owner | Commits |
| --- | --- | --- |
| `styles/tokens.css` | design system | 0, 7 |
| `styles/globals.css` (`button-progress`, `settle-seam`, `lit-field`, `hold-seam`, seam keyframes, print rules) | design system | 0, 1, 3, 4, 7 |
| `components/ui/button.tsx`, `lib/ui/button-variants.ts` | design system | 0 |
| `components/ui/settle-seam.tsx`, `lib/ui/settle-seam.ts` (new) | design system | 1 |
| `components/design/design-seam.tsx`, `design-step-demo.tsx`, `design-hold-demo.tsx` (new), `app/design/page.tsx`, `lib/design/copy.ts` | design system | 7 |
| `docs/design-system/DECISIONS.md` | design system | 0 |
| `app/(public)/page.tsx` | Hckerson's section | 1 |
| `components/layout/brand-row.tsx` (new) | Hckerson's section | 1 |
| `components/sections/invoice-promise.tsx`, `invoice-form.tsx`, `invoice-how.tsx` (new), `lib/invoice/constants.ts` (new keys only) | Hckerson's section | 1 |
| `app/(public)/preview/page.tsx`, `components/sections/preview-view.tsx` | Hckerson's section | 2 |
| `lib/ui/hb-crypto.ts`, `hb-crypto-table.ts`, `hb-crypto-data.ts` | Hckerson's section | 2 |
| `app/(public)/pay/[id]/page.tsx`, `components/sections/checkout-live.tsx`, `lib/ui/checkout-page.ts` | Hckerson's section | 3 |
| `components/sections/receipt-sheet.tsx`, `receipt-skeleton.tsx`, `components/features/receipt-stamp.tsx`, `lib/ui/receipt.ts` | Hckerson's section | 4, 7 |
| `app/(auth)/layout.tsx`, `lib/ui/auth-card.ts` | Hckerson's section | 5 (layout deleted in `1df3536`) |
| `app/(auth)/auth/login/page.tsx`, `app/(auth)/auth/register/page.tsx` (deleted) | Hckerson's section | `1df3536` |
| `app/(dashboard)/layout.tsx`, `app/(dashboard)/dashboard/page.tsx`, `components/layout/dashboard-account-menu.tsx` | Hckerson's section | `1df3536` |
| `proxy.ts`, `proxy.test.ts`, `lib/api-client.ts`, `lib/settings/routes.ts`, `lib/site/constants.ts` | Hckerson's section | `1df3536` |
| `components/features/hold-seam.tsx` (new), `components/sections/price-hold.tsx` | Hckerson's section | 7 |

Nothing in `lib/data/`, hooks, price, amount or paid-state logic, form fields or validation changed. The only route changes are the deletions in `1df3536`. `frontend/package-lock.json`, `docs/Long_Tail_Team_Briefing.md` and `docs/design-system/viewer/` are not in any commit.

## Checks

| Check | Result |
| --- | --- |
| Type-check, lint, tests | Pass before every commit: `tsc` clean, lint clean, 60 files and 359 tests |
| Layout shift | See the per-page list below the table. All pages measured on throttled Slow 4G with 4× CPU and the cache off. |
| Widths | Every touched page captured at 390 and 1440, light and dark. All are in the viewer. |
| Moment performance | Only `translate`, `scale` and `opacity` animate. With CPU throttled 4×, landing and receipt ran 88 frames with none over 20 ms (max 16.8 ms). Nothing loops. |
| Reduced motion | Landing and receipt seams fall back to a 120 ms fade with no delay; the stamp to a 200 ms fade. |
| Print | Receipt in print media, A4 and Letter, with the dark theme set: black ink on white, the stamp in ink, the seam replaced by a plain rule |
| Contrast | New pairs over the lit field at its strongest point. Light: text-secondary 4.74:1, text 11.55:1, primary-dark 5.08:1. Dark: text-secondary 5.36:1, primary-dark 5.17:1. text-muted on background, background-alt and surface-3 is 6.08 to 7.41:1. |
| Keyboard and focus | The brand row link and the new `/design` buttons use the shared focus ring. No control was removed or reordered out of reading order. |
| Upstream | `origin/hckerson/development` still `a4e443e` |

Layout shift (CLS) per page:
- `/`: 0.009 at 390, 0.007 at 1440
- `/preview`: 0 at 390, 0.004 at 1440
- `/preview` with the sample wallet: 0.0003
- checkout: 0 at 390, 0.005 at 1440
- receipt: 0 at both widths, down from 0.088

Two things were not checked:
- I didn't run a dedicated pass with ₦12,345,678.90, a long vendor note and a long wallet address. The sample invoices already carry a long address and a two-line note, and they wrap cleanly at 390.
- The moments have not been checked on a real phone.

## Left out

- **Step 6 (dashboard tuning).** Skipped at the owner's direction, because the dashboard is hidden after `1df3536`.
- **Price hold on a live checkout.** It needs a connected wallet and a live quote, so it was recorded on `/design` with the real `PriceHoldTimer` and no prices.

## Open questions

1. **Hckerson: take `1df3536`?** It deletes routes and changes redirects, which Phase 4 doesn't otherwise allow. **Recommendation:** take it for the hackathon build, and drop `035381e` when cherry-picking, since its pages no longer exist.
2. **Unused auth code.** The sign-in and register components, auth styles and backend email/password endpoints are now unused. **Recommendation:** keep them until after judging, then delete them in one cleanup commit, or replace them with a sign-in-with-Solana endpoint if the dashboard returns.
3. **Dashboard for admins after the hackathon.** **Recommendation:** add wallet sign-in (a signed message checked by the backend) and point the proxy at it. That needs backend work first.
4. **Preview duplicate-key warning.** Hckerson's sample preview logs a React duplicate-key warning for the wallet address in a list. **Recommendation:** use a per-row key in that list; this is a small fix in Hckerson's section.
5. **Price-hold meter percentage.** The existing `SegmentMeter` shows "100%" while seconds count down, in the warning colour at 60 s. **Recommendation:** drop the percentage from this meter or bind it to the seconds left; it's Hckerson's call, because it changes what the timer says.
6. **Sign-in shift of 0.015 at 1440.** This is moot now the page is deleted. It's listed only for the record.
