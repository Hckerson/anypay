# AnyPay design system: direction (Phase 1)

Branch `cage4d/design-system`, cut from `origin/hckerson/development` at `a4e443e`. Nothing in `frontend/` has changed yet.

**Sources for this document**

- Frames come from the two reference recordings. Frame numbers are seconds into the recording. Key frames are saved in [`refs/`](refs/).
- The current app is shown in [`refs/anypay-current-2026-12-14.jpg`](refs/anypay-current-2026-12-14.jpg): landing, checkout and receipt in light; dashboard Users, Sign-ups and checkout in dark. All were taken on the dev server with sample data.
- Colour values were sampled from the video. Video compression shifts them a little, so treat them as approximate.

**Rules that hold throughout**

- AnyPay borrows **principles** from Linear and Stripe, never their assets.
- Nothing here reverses an owner decision without flagging it. The open questions are in §7.

---

## 0. The core diagnosis (read this first)

The app's problem is **not** taste in any single component. The checkout, receipt and Users page all look competent on their own (current sheet). The problem is that the app is built from about 15 different sources, and each one keeps its own values for radius, shadow, depth and motion. Owner rules TOK-B10 and TOK-B11 required this: "each picked source keeps its own…".

What that looks like in the code:

- `tokens.css` has **74 tokens named after a source** (`--shadows-ndeko-*`, `--shadows-devl-*`, `--shadows-hb-crypto-*`, `--radii-cubby-lg`, `--gradients-handoff-*`…).
- It has **49 shadow tokens** and **13 radii**.
- Components use 12 different `rounded-*` values.

On screen, the checkout alone mixes several shapes:

- pill rows
- 24px cards
- square QR
- a gradient phone panel
- amber chips

What Linear and Stripe have in common is that **every surface obeys one depth language.** That is what reads as "premium". Adding new effects won't get us there; collapsing the system into one language will.

This collides with the owner's port-fidelity rules. See **Q1 in §7**. It is the single biggest decision in this whole effort.

---

## 1. What to take from each reference

### Typography

| Take | From | Evidence |
| --- | --- | --- |
| **Two-tone headings.** The heading opens with a short sentence in full ink, then continues in a muted ink at the same size and weight. The hierarchy comes from colour, not size, so there are fewer type sizes per screen. **Both references do this**, which makes it the strongest single pattern in the recordings. | Both | Linear [`12s`](refs/linear-12s-two-tone-heading.jpg) "The best place to build with AI. / Start, steer…"; Linear [`9s`](refs/linear-09s-feature-cards.jpg) "**Signals.** Understand what…"; Stripe [`0s`](refs/stripe-00s-hero.jpg), [`10s`](refs/stripe-10s-product-cards.jpg), [`33s`](refs/stripe-33s-dark-section.jpg) |
| **Big type gets tight tracking and tight leading.** The closing call to action is about 64px with roughly 1.05 leading and visibly negative tracking. | Linear | [`21s`](refs/linear-21s-closing-cta.jpg) |
| **Large numbers in a light weight.** Stat figures sit at regular-to-light weight and lean on size, not boldness. This is calm, the opposite of a casino. | Stripe | [`17s`](refs/stripe-17s-stats.jpg) "135+ $1.9T 99.999%"; [`39s`](refs/stripe-39s-wave-stats.jpg) |
| **Small UI text stays small and plain.** Nav and menu text is about 13px, and menu descriptions sit one ink step down. | Linear | [`1s`](refs/linear-01s-nav-dropdown.jpg) |
| **Dense UI type isn't shrunk to fit.** The pricing page keeps a roomy 14px rhythm with about 22px between list rows. | Linear | [`28s`](refs/linear-28s-pricing-density.jpg) |

### Colour and neutrals

| Take | From | Evidence |
| --- | --- | --- |
| **Near-black that isn't black.** The page is about `#09090b`, and surfaces step up by very small amounts: card about `#080808`/`#09090b`, secondary button `#161616`, hover fill `#29282d`. | Linear | sampled at [`9s`](refs/linear-09s-feature-cards.jpg), [`1s`](refs/linear-01s-nav-dropdown.jpg) |
| **Colour is rare.** The whole Linear site is greyscale. The only colours are a status icon or two inside product UI and one customer card. | Linear | [`5s`](refs/linear-05s-product-ui-fade.jpg), [`28s`](refs/linear-28s-pricing-density.jpg) |
| **White with blue-grey ink.** Stripe's body ink is a slate, not neutral grey, and its muted continuation is a desaturated blue-grey. AnyPay's neutrals are already cool (h 255), so this fits. | Stripe | [`0s`](refs/stripe-00s-hero.jpg) |
| **One accent, used only for action.** Stripe's indigo (about `#4920f6`) appears only on primary buttons and links. | Stripe | [`0s`](refs/stripe-00s-hero.jpg), [`33s`](refs/stripe-33s-dark-section.jpg) |
| **One deep "inverse" section on a light page.** Navy (about `#0e1638`) is used for the technical story. | Stripe | [`33s`](refs/stripe-33s-dark-section.jpg) |
| **Don't take:** Stripe's saturated orange-pink-violet ribbon, Linear's lime card, Stripe's indigo. The ribbon is the loudest thing in either recording and the furthest from "calm, money-handling". AnyPay's blue (h 258) stays the only action colour. | — | [`0s`](refs/stripe-00s-hero.jpg), Linear sheet 14s |

### Surfaces and depth

| Take | From | Evidence |
| --- | --- | --- |
| **On dark, depth comes from edges, not shadows.** The Resources dropdown is almost the page colour (sampled the same as the page) and separates only by a hairline border and a slightly lighter fill. There is no visible drop shadow. | Linear | [`1s`](refs/linear-01s-nav-dropdown.jpg) |
| **Product UI fades into the page** under a bottom mask instead of ending in a hard card edge. | Linear | [`5s`](refs/linear-05s-product-ui-fade.jpg) |
| **On light, depth is soft.** Cards are white on white, separated by a faint border plus a long, low-opacity shadow. Sections change by tint (a pale blue-grey band), not by boxes. | Stripe | [`10s`](refs/stripe-10s-product-cards.jpg), [`17s`](refs/stripe-17s-stats.jpg) |
| **Opening a menu blurs and dims the page behind it,** so the menu is the only sharp thing on screen. | Stripe | [`3s`](refs/stripe-03s-mega-menu-blur.jpg), [burst](refs/stripe-02.0-3.6s-menu-burst-12fps.jpg) |
| **Light comes from one source.** The hero's colour field sits in one corner and fades to white across the page; it is never a full-bleed wash. | Stripe | [`0s`](refs/stripe-00s-hero.jpg) |

### Borders

| Take | From | Evidence |
| --- | --- | --- |
| **Structural rails.** Faint vertical lines mark the content column edges, about `#f7f7f7` on white. They show the grid without drawing a single box. | Stripe | [`0s`](refs/stripe-00s-hero.jpg), [`17s`](refs/stripe-17s-stats.jpg) |
| **Grid of cells, not cards.** The feature row is three cells divided by 1px lines (about `#131313` on `#09090b`, so roughly 1.1:1), with no gaps and no per-card shadow. | Linear | [`9s`](refs/linear-09s-feature-cards.jpg) |
| **Caution:** Linear's hairlines are fainter than anything the owner has accepted. Rows 23–27 and 89 show the owner pushing back on borders that were too light. Section rails can be that faint because they're decorative. **Control and card edges stay at the owner's values.** | — | owner rows 23–27, 89 |

### Radii

| Take | From | Evidence |
| --- | --- | --- |
| **Pill buttons, small radii elsewhere.** The CTA buttons and the nav hover pill are fully round. Panels and cards are about 8–12px. | Linear | [`1s`](refs/linear-01s-nav-dropdown.jpg), [`21s`](refs/linear-21s-closing-cta.jpg) |
| Stripe's buttons are nearly square (about 4–6px). We **don't** take this: the pill is already AnyPay's button (taut-ui, brief TOK-B11), and Linear agrees with it. | — | [`0s`](refs/stripe-00s-hero.jpg) |

### Spacing and density

| Take | From | Evidence |
| --- | --- | --- |
| Public pages use **very large vertical gaps** between sections (about 160–200px at 1440 wide) and short sections with one idea each. | Both | Linear [`12s`](refs/linear-12s-two-tone-heading.jpg), [`21s`](refs/linear-21s-closing-cta.jpg); Stripe [`17s`](refs/stripe-17s-stats.jpg) |
| Product screens stay compact inside generous pages: the density lives in the product UI, not in the page. That is exactly the brief's split between compact dashboards and public pages that "may breathe". | Linear | [`5s`](refs/linear-05s-product-ui-fade.jpg) |

### Layout rhythm

| Take | From | Evidence |
| --- | --- | --- |
| Headings are left-aligned on a fixed column, with the content block below at the same left edge. Centred text appears only at the closing call to action. | Both | Linear [`12s`](refs/linear-12s-two-tone-heading.jpg) vs [`21s`](refs/linear-21s-closing-cta.jpg); Stripe [`10s`](refs/stripe-10s-product-cards.jpg) vs [`17s`](refs/stripe-17s-stats.jpg) |
| One idea per screen-height. Each section is a heading plus one visual. | Both | contact sheets |

### Motion

| Take | From | Evidence |
| --- | --- | --- |
| **Navigation is instant.** The nav hover pill jumps between items with no slide. The dropdown is fully drawn within one frame at 15fps (≤ about 67ms), with no visible scale or slide. This is the frequency rule in practice: things used all day don't animate. | Linear | [menu burst 0.9–2.1s](refs/linear-00.9-2.1s-menu-burst-15fps.jpg) |
| **Moving between menus is a crossfade inside one panel that resizes.** Switching from Developers to Solutions shows both column sets overlapping for about 1–2 frames at 12fps (about 80–160ms) while the panel changes width. It reads as one object, not two menus. | Stripe | [menu burst 2.0–3.6s](refs/stripe-02.0-3.6s-menu-burst-12fps.jpg), row 5 |
| **Ambient motion only in big, rare moments.** The hero colour field drifts slowly, and the "Scale with confidence" wave loops. Nothing ambient happens inside product UI. | Stripe | [`0s`](refs/stripe-00s-hero.jpg), [`39s`](refs/stripe-39s-wave-stats.jpg) |
| **Don't take:** the looping wave and the drifting ribbon as they are. They are WebGL-class decoration, and the kickoff rules out WebGL. A slow loop of that size also lands near the apple-design vestibular warning (one cycle per 5s). | — | — |

### Imagery and texture

| Take | From | Evidence |
| --- | --- | --- |
| **The product is the illustration.** Linear shows its real UI, faded. Stripe shows real checkout and billing UI, cropped and layered. Neither uses stock art for features. | Both | Linear [`5s`](refs/linear-05s-product-ui-fade.jpg); Stripe [`10s`](refs/stripe-10s-product-cards.jpg) |
| **Monochrome icon constellation:** a grid of dim integration glyphs with one lit centre glyph. | Linear | [`9s`](refs/linear-09s-feature-cards.jpg) |
| Stripe's faint dot-grid behind diagrams on the navy section. | Stripe | [`33s`](refs/stripe-33s-dark-section.jpg) |
| **Don't take:** logo walls (AnyPay has no customer logos to show and must not invent any), stage photography, book promos. | — | — |

---

## 2. How this maps onto AnyPay

**Your suggestion (dark Linear-style dashboards, light Stripe-style public pages): I agree in spirit, but not as a forced theme split.**

Why not force the split:

- Both themes already exist on every page.
- Users switch theme in the dgit account menu and the Settings › Appearance tab (owner rows 12 and 62).
- Pinning dashboards to dark would remove a working feature and contradict those decisions.

What I propose instead:

- **Dashboards (P04, P08–P11):**
  - **Dark is designed first** and is the default the first time someone opens the dashboard. Light is still fully supported.
  - Take from Linear: edge-defined depth, colour only for state, a near-black page with a 5-step surface ladder, and instant navigation.
  - Density doesn't change (body 14, controls 36, rows 44).
- **Public pages (landing, checkout `/pay/[id]`, receipt, auth, preview):**
  - **Light is designed first** and is the default. Dark is still supported.
  - Take from Stripe: a white page, tinted section bands, structural rails, single-source light, two-tone headings and light-weight hero figures.
- **Checkout is the exception.** It is public but it is a task, and people pay there. It gets Stripe's light and generosity on the outside, and Linear's precision inside the pay column: tight rows, figures aligned, nothing ambient.
- **Receipt is a document.** It gets Stripe's light, paper-like calm and no ambient light, because it has to print (owner row 69).

The landing page today is a headline plus a form on grey. It is the page that gains the most from this (current sheet, top left).

---

## 3. Typography proposal

**Recommendation: keep IBM Plex Sans and Plex Mono.** Change how display type is set, not the typeface.

Why keep Plex:

- It is owner decision row 2.
- It has the ₦ glyph (`latin-ext`), true tabular figures, and a mono with a slashed zero for addresses (row 5).
- It has a width axis we already use.
- Neither reference's typeface is available to us. Linear uses an Inter-style grotesk and Stripe uses Söhne, which is commercial.
- Switching typefaces the day before the deadline would affect every page's metrics and risk layout shift.

What changes:

| Role | Now | Proposed |
| --- | --- | --- |
| Display (public hero, closing CTA) | `h1` clamps 28→40px, 600, `wdth` 85, −0.015em | New `display` role: clamp 40→64px, **weight 500**, `wdth` 85, **−0.03em**, leading 1.05. Public pages only. |
| `h1` / `h2` | 600, −0.015em | 600 stays for dashboards. Tracking becomes **size-specific**: h1 −0.025em, h2 −0.02em, h3 −0.015em, h4 and below 0 (apple-design §15: one tracking value for every size is wrong somewhere). |
| Two-tone heading | none | A `heading-lead` + `heading-rest` pair. The lead is in `text`, the rest in `text-secondary`, at the same size and weight. One pattern component, no new sizes. |
| Hero figures (stats, receipt total, amount due) | `figure` utility at body weights | New `figure-display`: weight **400**, `wdth` 85, tabular lining, −0.02em. This is Stripe's light figures done in Plex. |
| Body, label, caption, micro | unchanged | unchanged (brief roles hold) |

**Licence:** SIL Open Font License 1.1, for both families.

**`next/font` plan:**

- No new font requests. `lib/site/fonts.ts` already loads Plex Sans variable with `axes: ["wdth"]` over `latin` + `latin-ext`, `display: "swap"`.
- The `wght` axis comes with the variable file, so weight 400 and 500 display cost nothing extra.
- Plex Mono stays at 400 and 500.
- In Phase 2 I'll add `adjustFontFallback` (on by default for Google fonts in Next) and check it in the `fix-layout-shift` pass, because the swap from fallback to Plex is the most likely load-time shift.

**Alternative, not recommended:** Inter (OFL) with Inter Display for headings. It is closer to Linear, but it is the most common face on the web, and the hackathon marks down templated looks. I haven't verified ₦ coverage for Inter, Geist or Instrument Sans in this session. Any swap would have to prove that first.

---

## 4. Proposed token changes (not applied)

Names follow the existing `--{group}-{role}` convention. **Every name in use today keeps working**: source tokens become aliases of the new roles (for example `--shadows-ndeko-card: var(--shadows-level-1)`) instead of being deleted, so no component breaks during Phase 2.

### Neutrals and surfaces

| Token | Current | Proposed | Why |
| --- | --- | --- | --- |
| Neutral ramp | 3 backgrounds + 4 text steps per theme, written as individual values | A 12-step cool ramp `--colors-gray-1…12` (h 255, chroma 0.004–0.012) per theme. Every background, text, border and wash role aliases a step. | One ladder means every surface step is a known, checkable contrast step. This is how both references keep greys coherent. |
| `--colors-background` dark | `oklch(0.17 0.004 255)` | `oklch(0.155 0.004 255)` | Closer to Linear's near-black (about `#09090b`, [`12s`](refs/linear-12s-two-tone-heading.jpg)) while still clearly not pure black. Contrast is re-checked in Phase 2. |
| Surface ladder dark | page 0.17 → alt 0.205 → muted 0.24 | page 0.155 → L1 0.18 → L2 0.205 → L3 0.225 → L4 0.245 | Five depth levels (see Elevation). Steps stay small, as Linear's do. |
| `--colors-background` light, public | `oklch(0.97 0.004 255)` (grey page) | Public pages: `oklch(0.995 0.002 255)` white page, plus a new `--colors-band` `oklch(0.975 0.006 255)` for tinted sections. Dashboards keep the 0.97 grey page. | Stripe's white page with pale bands ([`17s`](refs/stripe-17s-stats.jpg)). Grey pages read as "app", white reads as "public". |
| `--colors-rail` | none | Light `oklch(0.955 0.003 255)`, dark `oklch(0.22 0.004 255)`. Decorative only, never a control edge. | Stripe's column rails ([`0s`](refs/stripe-00s-hero.jpg)). They are deliberately faint and kept apart from `border`, which the owner has tuned (rows 23–27, 89). |
| `--colors-border`, `-dark`, `-light` | owner-tuned values | **unchanged** | Owner rows 27 and 89. |

### Elevation (replaces 49 shadows with 5 levels plus specials)

Each level is a set of four tokens: `--surfaces-level-N` (fill), `--borders-level-N` (edge), `--shadows-level-N` (drop) and `--highlights-level-N` (inset top light, dark only).

| Level | Used by | Light | Dark |
| --- | --- | --- | --- |
| 0 page | page | page fill, no edge | page fill, no edge |
| 1 raised | cards, table shell, pay column | white + `border` + `0 1px 2px` at 4% | L1 + `border` + no drop + 3% top highlight |
| 2 floating | popover, menu, select, tooltip | white + `border` + `0 8px 24px -6px` at 10% | L2 + 8% edge + `0 12px 32px -8px` at 50% + 4% highlight |
| 3 overlay | dialog, sheet | white + `0 24px 48px -12px` at 18% | L3 + 10% edge + deep drop + 5% highlight |
| 4 top | toast, command palette | as level 3 plus a ring | L4 + ring + 6% highlight |

`--shadows-level-1` and `-2` already exist (Material values). They become the new recipes; their names stay. Rings stay as their own role: focus, `pay-method-on` and `stepper-current`. **Why:** in dark, depth reads from the edge and the top highlight, as in Linear ([`1s`](refs/linear-01s-nav-dropdown.jpg)). In light, depth reads from a soft drop, as in Stripe ([`10s`](refs/stripe-10s-product-cards.jpg)). One scale serves both.

### Radii (13 → 6 roles)

| Current | Proposed | Why |
| --- | --- | --- |
| xs 2, sm 4, md 6, ndeko-md 8, lg 10, cubby-lg 12, xl 14, 2xl 16, spotlight 22, card 24, dialog 24, full | **`xs` 4** (checkbox, keycap, tag), **`sm` 6** (menu row, segmented indicator), **`md` 10** (input field, select item, small card), **`lg` 14** (popover, select popup, panel), **`xl` 24** (card, dialog, auth card, sheet top: owner row 47), **`full`** (button, switch, radio, pill input). Old names alias to the nearest role. | Six steps, each used for one kind of thing. `rounded-full` is already the most used value (43 uses); 2px moves to 4 and 22 moves to 24. Owner row 20's 2px tolerance covers the 8→10 and 12→14 moves. 16→14 sits at the edge of it. |

### Spacing

| Current | Proposed | Why |
| --- | --- | --- |
| 4px scale with empty `--spacing-0/5/20/32` | Fill them (0, 1.25rem, 5rem, 8rem: the brief's own waiting values, TOK-B19). Add public section gaps `--margins-section-2xl` 8rem and `-3xl` 10rem. | Public pages need Linear and Stripe's 160–200px section rhythm. Dashboards don't use these. |

### Type

| Token | Current | Proposed |
| --- | --- | --- |
| `--letter-spacings-heading` | −0.015em for every heading | Split into `-display` −0.03em, `-h1` −0.025em, `-h2` −0.02em, `-h3` −0.015em. The old name stays an alias of `-h3`. |
| `--font-sizes-display` | none | `clamp(2.5rem, 1.9rem + 2.6vw, 4rem)`, line height 1.05, weight 500 |
| `--font-weights-figure-display` | none | 400 |

### Motion presets (on top of the existing durations)

The existing curves stay. `out` `cubic-bezier(.22,1,.36,1)` is already the strong ease-out the animate skill asks for, so we don't fork it. The presets are named combinations of what's there:

| Preset | Duration | Curve | Properties | Use |
| --- | --- | --- | --- | --- |
| `press` | fast 120ms | out | `transform: scale(0.97)` | every pressable element, `:active` |
| `hover` | fast 120ms | `ease` | colour, background | `(hover: hover) and (pointer: fine)` only |
| `pop` | overlay 200 in / 140 out | out | opacity + `scale(0.97→1)`, origin at the trigger | popover, menu, select, tooltip |
| `sheet` | slow 320ms | **new** `--timing-functions-drawer` `cubic-bezier(0.32,0.72,0,1)` | `translateY(100%)` | mobile sheets, drawers |
| `swap` | normal 200ms | smooth | crossfade + 2px blur | content swaps in one container (Stripe [menu burst](refs/stripe-02.0-3.6s-menu-burst-12fps.jpg)) |
| `reveal` | slower 480ms | out | opacity + 12px rise; stagger 0 / 80 / 140ms (non-uniform) | public pages only, once per load |
| `settle` | slower 480ms | out | the signature (§5) | rare: paid, joined |
| none | 0 | — | — | nav hover, tab switches, the command palette, keyboard actions (Linear [menu burst](refs/linear-00.9-2.1s-menu-burst-15fps.jpg)) |

`overshoot`, `back-out` and `hb-pagination` come from picked sources and the owner kept them in row 19. They stay, but no new component uses them, because the brief says money never wobbles.

---

## 5. AnyPay's own signature: the Settle line

The brand already has a motif: **"pieces become one"**. The Split-leg A mark is a leg in pieces joining one solid stroke (brief BRA-B1/B2), and the dust plan's legs join into one settled whole. Neither Linear nor Stripe has anything like it. I propose making it a **material**, not just a logo.

**The Settle line** is a hairline with two states:

- **Pending:** segmented, made of short dashes with gaps. The number of segments can carry meaning: payments received, tokens in a dust plan, seconds left in a hold.
- **Settled:** the gaps close into one continuous line in the action blue's ink, then fade to the neutral border.

Where it lives:

| Surface | Pending | Settled |
| --- | --- | --- |
| Checkout progress (S8) | one segment per payment leg | when the bill is paid |
| Price-hold countdown (S7) | the existing segment-meter *is* this line. Segments drain linearly (time must look linear, brief). It stays green with the text warning, per owner row 47 | — |
| Receipt divider under the total | — | drawn solid; on first view of a newly paid receipt it closes once, then the PAID stamp lands |
| Landing hero | a row of token "pieces" (labelled example tokens, never prices) on a segmented line | joins into one USDC line: the product's promise in one gesture |
| Dashboard | static only: a settled invoice row's left rule is solid, an open one is segmented. No motion (high frequency) | — |

Why it works:

- It is pure CSS and SVG (`stroke-dasharray` and `clip-path`): no WebGL, no images.
- It works in print and under reduced motion, where the joined end state shows without travel (brief BRA-B2 already says this).
- It encodes a real state, so it is never decoration on functional UI.

In light, public pages also get a **single-source light**, Stripe's principle without Stripe's rainbow:

- one radial wash of `primary` at about 6% chroma, from the top-right corner of the hero and the pay column
- fading to white within about 40% of the width
- static, with no drift

It is the "settled" blue, lit.

---

## 6. Assets

| Asset | Status | Source |
| --- | --- | --- |
| Mark, wordmark, lockup, tile, favicon, app icons | exist | `components/brand/`, `app/icon.tsx`, `app/apple-icon.tsx` (owner row 3) |
| Open Graph cards (site, per bill) | exist | `components/brand/og-*.tsx`, `app/opengraph-image.tsx` (row 13) |
| CoinGecko "Powered by" and GeckoTerminal logos | exist, **untouchable** | `public/brand/*.svg` (brand-kit files) |
| Icons | exist | `@hugeicons/react` + `core-free-icons` 4.5.0 |
| Fonts | exist | Plex Sans and Plex Mono via `next/font/google`; static Plex files for OG |
| Landing hero visual | **needed** | Built by us in SVG and CSS: the Settle line with example token pieces. Values are labelled examples. **No token prices or rates.** |
| Product "screens" for the landing page | **needed** | Rendered from the real checkout and receipt components with clearly labelled sample data, faded at the edge (Linear [`5s`](refs/linear-05s-product-ui-fade.jpg)). Not screenshots, so they theme and stay accurate. Rates and USDC conversions must be hidden or shown as "example" (see Q4). |
| Token and wallet icons | partly exist (wallet dialog, token rows) | Unchanged. Token icons come from on-chain metadata already in use, never redrawn. |
| Texture | **optional** | A 2–3% SVG `feTurbulence` grain on the dark landing band only, generated in CSS. Skip if it costs paint time on mobile. |
| Dot grid for diagrams | **optional** | A CSS `radial-gradient` pattern, our own (principle from Stripe [`33s`](refs/stripe-33s-dark-section.jpg)) |
| `/design` showcase page | **needed by the kickoff, blocked by owner row 45** | See Q2 |

---

## 7. Open questions for the owner (each with a recommendation)

**Q1. Port fidelity vs one system.**

Owner rules TOK-B10/B11 and rows 19–21 and 48 say each source's look lands exactly as the source has it. Phase 3 of this kickoff merges the duplicates and restyles every component from shared tokens. Those two can't both hold.

- **Recommend:** keep each source's structure, behaviour and copy, which is what rows 21 and 48 were really protecting. Move its visual values (radius, shadow, edge, motion curve) onto the shared system tokens.
- This needs an explicit new row reversing "character kept as exact-value tokens".
- Without it, Phases 2 and 3 can only add aliases, and the app won't look like one system.

**Q2. The `/design` showcase page.**

Row 45 says "No component specimen page from now on" (the `/kit` page was deleted at the owner's word). The kickoff asks for `/design`.

- **Recommend:** a dev-only route, `app/(dev)/design`, that returns `notFound()` in production and is never linked or indexed. Every value on it is visibly labelled "Example".
- Or skip it, and use the pages themselves plus Phase 5 screenshots.

**Q3. Default theme per area.**

- **Recommend:** dashboards default to dark and public pages default to light, the first time only. The user's saved choice always wins.
- Alternative: keep following the system setting everywhere, as today.

**Q4. Example amounts on the landing page.**

The rules ban mocked prices.

- **Recommend:** the landing shows a sample bill amount in naira, labelled "Example". It never shows a token price, an exchange rate or a USDC conversion.
- Or show no amounts at all, which is safest for the hackathon rule.

**Q5. Dark background depth.**

- **Recommend:** move the dark page from 0.17 to 0.155 lightness (closer to Linear) and rebuild the surface ladder on top.
- Or keep 0.17. That's safer, because the owner has tuned dark borders against it (row 27).

**Q6. Radius consolidation moves some components 2–4px.**

Examples: the 16px toast to 14, the 22px command spotlight to 24, the 8px ndeko field to 10.

- **Recommend:** accept. All of these are within or at the edge of the row 20 tolerance.

**Q7. Typeface.**

- **Recommend:** keep Plex with the display changes in §3.
- Or test Inter Display for public headings only, after verifying ₦.

**Q8. Overshoot and spring tokens kept from sources** (row 19).

- **Recommend:** keep them where they are, and use no-bounce presets for everything new.

**Q9. Ambient motion.**

- **Recommend:** no looping ambient motion anywhere. The only motion is a single entrance on the landing page and the Settle line on state change.
- Or allow one slow static-to-lit fade on the hero light.

**Q10. Unknown in this session.**

The Design-plugin skills `design-system` and `design-critique`, plus `wow-web` and `reference-design-system`, weren't available. Phase 4 needs `wow-web` for the signature moments.

- **Recommend:** load them into the session before Phase 4, or approve using `animate` + `choreograph` + `emil-design-eng` in their place.
