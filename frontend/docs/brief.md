# AnyPay visual brief

The record every pagecraft layer reads when a layer file says "the brief's". Values live in `styles/tokens.css`; this file says what each one is for. Sourced 2026-12-12 through `ui-sources`, approved by the owner (`docs/owner-decisions.md` rows 1–4).

## Density and tone

- **Density:** compact. Body 14px, controls 36px, rows 44px, touch targets 44px on coarse pointers.
- **Tone:** calm and trustworthy, money-handling. Never casino, never "degen". Restraint is the default loudness.

## Colour: one job per hue (TOK-B4)

| Hue (OKLCH h) | Job | Roles |
| --- | --- | --- |
| 258 blue | Action, its focus ring, and selection (one family) | `primary*`, `accent*`, `focus` |
| 190 teal | Chart series only, kept off the action hue (admin stats) | `highlight*` |
| 190 teal, 48 orange, 315 purple | Chart series, in this fixed order (sign-up stats, P11). Validated with the dataviz six-checks script against the card surface in both themes: lightness band, chroma floor, CVD separation all-pairs (worst 14.2 light / 13.9 dark), normal-vision floor (25.9 / 26.6), 3:1 against the surface. Kept off the action blue; beside a state colour the chart leans on the state's icon and word, never hue alone | `chart-1`…`chart-3` |
| 150 green | Success: paid, confirmed, SAFE | `success`, `success-light` |
| 65 / 75 amber | Warning: part paid, short, not matched, CAUTION | `warning`, `warning-light` |
| 27 red | Error: needs review, failed (solid fill), RISKY | `error`, `error-light` |
| 300 violet | Info: paid twice | `info`, `info-light` |
| 25, 70, 115, 155, 200, 235, 280, 325 identity | Object identity only: the tile behind a payment's merchant initial (S2) and a token method's icon (S4), picked by hashing the name or mint (hyperblur transaction-list's hashed hue, owner row 49). Never an action, selection or state | `identity-1`…`identity-8` (ink), `-light` (tile), `-edge` (tile border) |
| 255 cool neutral | Every grey, wash, hairline, shadow and scrim (TOK-B6) | `background*`, `text*`, `border*`, `wash-*`, `skeleton`, `overlay` |

- **Neutral states** (open, expired, cancelled, confirming, UNKNOWN) use `text-secondary` on `background-muted`, no hue.
- **Suffixes:** `X` is the solid fill under `text-inverse` (for state hues also their text colour); `X-dark` is the strong value (text and links on surfaces, hover fill); `X-light` is the tinted wash behind badges and selected rows. In dark mode `-dark` is the *lighter* value: the name keeps the role, not the lightness. Do not "fix" it.
- **Status is never colour alone** (MRK-B1): every state has a word, and the receipt's FAILED is the one solid fill.
- **Attribution** text uses `text-secondary`.
- **Focus ring** sits outside fills (`--outline-offsets-focus` 2px). An inset ring on a solid fill uses `text-inverse`, never `focus` (focus on primary is 1.2:1).
- **Accent vs primary:** one family by design; `accent` is consumed by `::selection` and the mark's settled leg.
- **Incoming shadcn items:** `bg-accent` used as a menu or option hover is retokened to `bg-wash-hover`.
- **Floating panels:** each picked popup keeps its own surface, edge, shadow, radius and motion shape. `popup-surface` and `popup-motion` in `styles/globals.css` are only for a popup no picked source covers.
- **Not used for action:** Solana purple, CoinGecko green.

Contrast was verified by calculation for every text, icon and focus pair in both themes (TOK-B18); the table is in the colour dossier summarised in `docs/owner-decisions.md` row 1. Tightest pair: muted text on a pressed row over the muted surface, 4.66:1 (light).

## Surfaces, borders, depth

- **Surfaces** ladder: page `background` → raised `background-alt` (cards, popovers) → `background-muted`. Steps 1.06–1.16:1 (TOK-B8).
- **Border treatment:** each picked source keeps its own edges. Where a source's control has no boundary reaching 3:1 against its surroundings (PRI-B12, WCAG 1.4.11), `border-dark` (shadcn `input`) supplies one, and that is a forced change; `border` and `border-light` are decorative dividers only.
- **Washes:** hover and active are the ink at alpha (`wash-hover`, `wash-active`).
- **Depth (TOK-B10):** each picked source keeps its own shadows and rings, carried as tokens holding its exact values. The `sm` to `xl` shadow roles are for parts no picked source covers; floating layers stay distinguishable from resting ones.

## Shape (TOK-B11)

Shape comes from each picked source, carried as tokens holding its exact values (owner rule: port exactly). Components reach these values through `docs/port-fidelity.md`; a part no picked source covers follows the nearest picked source of the same kind.

| Component | Source | Shape |
| --- | --- | --- |
| Button | taut | Pill (radius half the height), presses to a square (0.375 to 0.75rem by size) |
| Input | taut | Pill by default; `rounded` 12px; `square` 8px |
| Field control, textarea, select trigger | cubby | 12px |
| Select popup / item | cubby | 14px / 10px |
| Checkbox | cubby | 6px |
| Switch, radio | cubby | Full |
| Segmented control | iandefined | Root 12px; indicator 6px |
| Dialog, alert dialog | taut | 24px (mobile sheet: top corners 24px) |
| Toast | taut | 16px; anchored 12px (tooltip style) or 16px |
| Popover | ndeko | 14px |
| Account menu | dgit | Panel 12px; rows 6px |
| Command palette | panelui | 16px; spotlight 22px |
| Skeleton | taut | 8px |

## Type (TOK-B12, SC-B1, SC-B2)

- **Faces:** IBM Plex Sans (variable, `wdth` and `wght`) and IBM Plex Mono 400/500, OFL, through `next/font/google` with `latin` + `latin-ext` (₦ is in `latin-ext`).
- **Voice:** display is Plex Sans narrowed (`wdth` 85, `--font-widths-display`) at 600 with tight tracking; body is Plex Sans at normal width, 400. Display and body differ on cut, weight, size and tracking.
- **Roles:** `h1` 28→40px fluid, `h2` 22→28px fluid, `h3`–`h6` 20/18/16/14px titles, `lg` 16px lead, `base` 14px body, `sm` 13px secondary, `label` 13px/500 (controls, labels, metadata), `caption` 12px, `micro` 11px/600 uppercase +0.06em. `xs` aliases caption.
- **Money:** the `figure` utility (lining, tabular figures). In a mixed-currency column keep the currency sign in its own cell (₦ is wider than a digit).
- **Addresses, signatures, codes:** the `addr` utility (Plex Mono, slashed zero, no ligatures, always left-to-right, breaks anywhere).
- **Measures:** prose 65ch, settings 40rem, form label 8rem, page 72rem.
- **Inputs on touch** are at least 16px so iOS doesn't zoom.

## Spacing (TOK-B13)

One scale on a 4px base: Tailwind's `--spacing` is `--spacing-1` (0.25rem), so `p-4` is 16px. Named roles: gaps xs 4 / sm 8 / md 12 / lg 16 / xl 24; paddings sm 8 / md 16 (mobile gutter) / lg 24 / xl 32; section margins 32 / 48 / 64 / 96.

## Motion (TOK-B14, TOK-B15)

| Tier | Duration | Use | Reduced |
| --- | --- | --- | --- |
| fast | 120ms | Hover, colour, press | 120ms (colour is not motion) |
| normal | 200ms | Popover, tooltip, accordion, small travel | 120ms crossfade |
| slow | 320ms | Sheet, drawer | 120ms crossfade |
| slower | 480ms | Number tween, large reveal | 0ms (end state) |
| overlay enter / exit | 200 / 140ms | Overlays | 120 / 100ms |

- **Easing:** out `cubic-bezier(.22,1,.36,1)`, in `cubic-bezier(.32,0,.67,0)`, in-out `cubic-bezier(.65,0,.35,1)`, smooth `cubic-bezier(.25,0,.3,1)` for crossfades, `linear` for countdowns and progress (time must look linear).
- **Spring:** `MOTION_SPRING` = `visualDuration` 0.32 s, no bounce (money never wobbles). `MOTION_DURATION` mirrors the CSS tiers.
- **Reduced motion:** tokens decide (owner decision 4a). The global override keeps animations off; transitions follow the reduced tokens. Travel motion is gated with `motion-safe:` and `MotionConfig reducedMotion="user"`.
- Transitions name their properties (`transition-colors`, `-opacity`, `-transform`, `-shadow`); bare `transition` and `transition-all` are banned.

## Tokens waiting for a consumer (TOK-B19)

Researched and approved but left empty until something reads them. Fill from here when the first consumer lands:

| Token | Value |
| --- | --- |
| `--durations-slow` / `-reduced` | 320ms / 120ms |
| `--durations-slower` / `-reduced` | 480ms / 0ms |
| `--spacing-0`, `-5`, `-10`, `-20`, `-32` | 0, 1.25rem, 2.5rem, 5rem, 8rem |
| `--paddings-xs`, `--paddings-2xl` | `var(--spacing-1)`, `var(--spacing-12)` |
| `--outline-offsets-focus-inset` | -2px |
| `--z-indices-base`, `-dropdown`, `-fixed`, `-modal-backdrop`, `-modal`, `-tooltip` | 0, 10, 30, 40, 50, 70 (sticky 20, popover 60 and skip link 80 are filled) |
| `--shadows-2xl` | No recipe; no consumer planned |

When a value is filled, its reduced-motion twin is filled too, and the `prefers-reduced-motion` block in `tokens.css` points the base token at it.

## Brand (BRA-B1, BRA-B2)

- **Mark: Split-leg A.** The left leg of an "A" is broken into pieces that join one solid apex and right leg: pieces of any token become one stable stroke. No crossbar, like the backend Blink icon. Geometry in `lib/brand/constants.ts`: full cut at 24px and up, glyph cut (two pieces, wider gaps) at 20px and below.
- **Tones:** `duo` (pieces in the text colour, settled leg in `accent`), `mono` (all `currentColor`; inverse surfaces, beside the CoinGecko attribution), `tile` (accent square with an 18.75% radius, mark in `text-inverse`; favicon, app icon, future Blink icon).
- **Clear space:** 0.25 × mark height. Mark-to-wordmark gap 0.375 × mark height (`--gaps-mark`). Mark height in the header is half the header height (`--sizes-mark`). Minimums: full 24px, glyph 16px, lockup 20px tall.
- **Accessible name:** a mark that is a link's only content is named "AnyPay home" (`HOME_LINK_LABEL`); beside visible text it is hidden from assistive technology.
- **Copy voice:** plain, calm, second person. Fiat first, then the token. One fact per sentence, about 12 words at most, no exclamation marks, no jargon ("may cost more", never "slippage"). Each sentence states a verified fact ("Checked on-chain"). Examples: "Price in naira. Get paid in USDC." "Pay with what you already hold."
- **Motif outside the logo:** "pieces become one". The dust plan's legs read as segments joining one settled whole, and the receipt shows that join as its settled state. Under reduced motion the joined end state shows without travel.
- **Backend Blink icon:** `ACTION_ICON_SVG` in `../backend/src/common/enums/actions.ts` is slate with Tailwind green `#22c55e`, which would read as "success". Flagged for Emmanuel: replace it with the tile glyph using hex from these tokens. Not edited here.
- **Open Graph image:** ogimagecn was not chosen (owner decision 4b). Still to source.
