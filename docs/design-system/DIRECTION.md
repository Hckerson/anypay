# AnyPay design direction (Phase 1, restart)

Status: draft for approval. Nothing in `tokens.css` or the components has changed. Sources: `linear_site_ref.mp4` (45 s) and `stripe_ref.mp4` (63 s), read as contact sheets at 1 fps, scene-change frames, full-resolution crops, 15 fps bursts around transitions and sampled pixel values. Key frames are in [`refs/`](refs/), and current-app screenshots (1440 px, light and dark) are in [`refs/current/`](refs/current/).

Frame names carry the timestamp: `refs/linear/linear-28.5s-pricing.jpg` is Linear at 28.5 s. Burst sheets carry a range (`…-00.6-01.6s-…-15fps.jpg`), and the clock printed on each tile counts from the start of that range.

The principle running through this document: **take how the references behave, not how they look.** AnyPay should still look like itself, a calm naira-to-USDC bill product, when the reference names are removed.

---

## 1. What to take, by category

### Typography

| From | Take | Leave | Evidence |
| --- | --- | --- | --- |
| Linear | Headings at a medium weight (about 500–510), normal width and tight tracking (about −0.02em). The heading is quiet; size and whitespace carry it. | Its typeface. | `linear-00.5s-hero.jpg` ("Where your teams plan…"), `linear-28.5s-pricing.jpg` ("Pricing" at about 56 px, medium) |
| Linear | **Two-tone section intros.** A bold short claim, then the explanation in the same size in muted grey, as one paragraph: "**Self-driving product operations.** Automate recurring workstreams." It gives hierarchy without a second type size. | — | `linear-12s-section-intro.jpg`, contact sheet 2 (16–18 s) |
| Linear | Big numerals at a light weight with a small muted caption under them ("2.0x / Increase in filed issues"). | — | `linear-41s-stats.jpg` |
| Stripe | The same two-tone idea at display size: ink first sentence, slate-blue continuation (`#456687`, 5.99:1 on white). Stripe also tints its muted text slightly blue, which reads as "financial" rather than as a generic grey. | The weight-300 hero face (Söhne, commercial). | `stripe-00.5s-hero.jpg`, `stripe-33s-navy-section.jpg` |
| Stripe | A large display size (about 48–56 px) used **once per page**, centred on its own band ("The backbone of global commerce"). | — | `stripe-17.5s-stats-band.jpg` |

### Colour and neutrals

| From | Take | Leave | Evidence (sampled pixels) |
| --- | --- | --- | --- |
| Linear | A near-black page, not grey: `#09080B` (oklch 0.137). Panels sit one small step up (`#131215`, 1.07:1) and are told apart by an edge, not a fill. | Its faint violet tint (hue 301). AnyPay keeps its cool 255 neutral (brief TOK-B6). | `linear-00.5s-hero.jpg` page, `linear-05s-product-ui.jpg` panel |
| Linear | Colour is almost absent. The only saturated pixels are status (the yellow star, a teal icon) and one violet toggle. Everything else is grey. | — | `linear-28.5s-pricing.jpg` (violet "Billed yearly" toggle is the only hue on screen) |
| Stripe | Ink is navy, not black (`#020623`, oklch 0.143 0.062 267), and the deep sections are navy (`#0D1437`) rather than grey-black. Navy reads as "money". | The fuchsia/orange gradient palette: it is Stripe's signature and would read as casino against the brief. | `stripe-00.5s-hero.jpg`, `stripe-33s-navy-section.jpg` |
| Stripe | Light bands step only a hair off white (`#F8F9FE`, about 1.05:1) to separate sections without a border. | — | `stripe-17.5s-stats-band.jpg` |

### Surfaces and depth

| From | Take | Evidence |
| --- | --- | --- |
| Linear | **Depth by edge, not shadow, in dark.** The product panel's border is `#2B2A2D` (1.40:1 on the page) and hairline dividers are `#1E1D20` (1.19:1). No visible drop shadows anywhere on dark surfaces. | `linear-05s-product-ui.jpg` |
| Linear | Floating menus are the one place with real separation: an opaque panel with a slightly lighter fill and a hairline edge. | `linear-02s-megamenu.jpg` |
| Stripe | **Depth by light in light mode.** White cards sit on a near-white field and are lifted with long, very soft shadows. The gradient sits *behind* the product card, never under its text, which stays on solid white. | `stripe-10.5s-product-cards.jpg` |
| Stripe | Section changes by surface colour (white → off-white → navy) rather than rules. | contact sheets 2–4 (16 s, 30 s, 46 s) |

### Borders

| From | Take | Evidence |
| --- | --- | --- |
| Linear | Two border strengths only: a hairline divider that is barely there (about 1.2:1) and a container edge a step stronger (about 1.4:1). Columns in pricing and stats are split by full-height vertical hairlines with no boxes. | `linear-28.5s-pricing.jpg`, `linear-41s-stats.jpg` |
| Stripe | Vertical guide lines at the content edge (a 1 px line running the page height at the left margin) frame the layout, like ledger rules. | `stripe-00.5s-hero.jpg` (line at x≈160), `stripe-33s-navy-section.jpg` |

AnyPay already has the matching roles: `border` (decorative) and `border-dark` (the 3:1 control boundary, WCAG 1.4.11). The references confirm that split. Owner rows 23–27 and 89 show the owner wants dark-mode borders *quieter*, and Linear supports that.

### Radii

| From | Take | Evidence |
| --- | --- | --- |
| Linear | Pill buttons ("Get started", nav active state), with panels at about 12–16 px. Small radii on dense UI. | `linear-05s-product-ui.jpg`, `linear-28.5s-pricing.jpg` (pill on "Pricing") |
| Stripe | Small radii on cards (about 6–8 px) and fully rounded only for the "Chat now" pill. | `stripe-10.5s-product-cards.jpg` |

Both references keep cards **smaller** than AnyPay's current 24 px (`--radii-card`, `--radii-dialog`), which is what makes the users table and pay rows feel soft and consumer-ish (`refs/current/users-dark.jpg`, `pay-light.jpg`).

### Spacing and density

| From | Take | Evidence |
| --- | --- | --- |
| Linear | Dense inside the product (rows about 32 px, 13 px text) and generous outside (section gaps of about 160 px at 1918 px). Density is a property of the *surface*, not the site. | `linear-05s-product-ui.jpg` vs `linear-12s-section-intro.jpg` |
| Stripe | Wide public layout: content starts at a fixed left rail, long measures for intros, very large vertical rhythm (about 120–160 px between sections). | contact sheet 2 (17–19 s) |

This matches AnyPay's existing rule (dashboards compact at 14 / 36 / 44, public pages may breathe). Nothing to change in the dashboard numbers.

### Layout rhythm

| From | Take | Evidence |
| --- | --- | --- |
| Linear | Left-aligned section intros, then a full-width product panel, then a three-column row of short feature captions. The same three-beat rhythm repeats every section. | `linear-12s-section-intro.jpg`, contact sheet 1 (8–11 s) |
| Stripe | Left-aligned hero with the product shown *in use* beside it, then cards that each show one real UI state (a checkout, a billing meter). | `stripe-10.5s-product-cards.jpg` |
| Both | One closing call to action, centred, with lots of space ("Built for the future. Available today."). | `linear-21s-closing-cta.jpg` |

### Motion

| From | Take | Evidence |
| --- | --- | --- |
| Linear | **Menus open instantly.** The mega menu is fully drawn within 1–2 frames (≤ 67 ms) of the hover landing, with no hover-intent delay and no visible slide. Appropriate for a tool used all day. | `linear-00.6-01.6s-menu-open-15fps.jpg` (tiles 0.800 → 0.867) |
| Stripe | **One persistent panel whose contents swap.** Moving between "Developers" and "Solutions" keeps the panel in place and crossfades the columns with a short horizontal shift, over about 130–200 ms. The first open waits for hover intent (about 0.5 s). | `stripe-02.9-03.9s-menu-switch-15fps.jpg` (tiles 0.333–0.467), `stripe-01.5-02.5s-menu-open-15fps.jpg` |
| Stripe | Scroll-in content arrives with small travel (a few px) and fades. No parallax on content. | contact sheet 1 (6–9 s) |
| Stripe | The ambient wave/ribbon art moves slowly behind stats, never behind text. | `stripe-40s-wave-stats.jpg` |

The existing AnyPay motion tokens (120 / 200 / 320 / 480 ms, out `cubic-bezier(.22,1,.36,1)`, no-bounce spring) are already in this range, so the change is naming presets, not new timing (item 4).

### Imagery and texture

| From | Take | Leave | Evidence |
| --- | --- | --- | --- |
| Linear | Product UI *is* the imagery. ~~No illustrations, no photos in the product story.~~ **Superseded by DECISIONS Q12:** product UI stays the main imagery; one illustration system sits beside it (`ILLUSTRATION.md`). Still no photos. | Customer logos and photos. | `linear-05s-product-ui.jpg` |
| Stripe | Light as material: one large gradient field behind the hero and behind product cards. | The specific ribbon shapes and fuchsia/orange colours, the "wave" particle art, the book promo. | `stripe-00.5s-hero.jpg`, `stripe-10.5s-product-cards.jpg` |
| Stripe | Faint dotted grid texture inside the navy diagram section, used as a stage for one diagram only. | — | `stripe-33s-navy-section.jpg` |

---

## 2. How this maps onto AnyPay

The suggestion was Linear's precision and dark surfaces for the dashboards, and Stripe's light, generous, gradient-lit pages for landing, checkout and receipt. **I agree with half of it and would change half.**

**Agree: dashboards take Linear.** `/dashboard/*` is a working tool (users, sign-ups, settings) used repeatedly, so it gets Linear's discipline: near-black page, edges instead of shadows in dark, muted greys, instant menus, smaller radii. AnyPay's dashboard already follows the hyperblur frame (owner rows 11, 24), which is Linear-like, so this is tuning rather than redesign.

**Change 1: "dark dashboards" should mean dark-first, not dark-only.** The app has a working light/dark/system theme and every token is solved for both (owner row 1). I recommend tuning the dark ramp to Linear's depth model and making it the reference theme for dashboard screenshots, while keeping light fully supported (see open question Q5).

**Change 2: only the landing gets the gradient light. Checkout and receipt stay calm paper.**
- **Landing (`/`, `/preview`):** Stripe's light, generous layout, with AnyPay's own lit field (item 5) behind the hero. This is the one first-impression surface.
- **Checkout (`/pay/[id]`):** this is where money moves, often inside a wallet's in-app browser on a phone, and often in dark mode (most Solana wallets default to dark). It takes Stripe's *layout* lessons (generous spacing, product state shown plainly, text on solid surfaces) but not the gradient behind the amounts. The lit field may appear only as a thin band at the top or behind the QR hand-off card, never under figures (wow-web rule: textures are stages, never behind data). It follows the system theme like today.
- **Receipt (`/receipt/[id]`):** this is a document people print and forward. It should read as paper: white sheet, ink text, the PAID stamp as the one moment. No gradient. Stripe's lesson here is the *navy ink and slate secondary*, not the light.

**Change 3: the brief's tone wins over Stripe's colour.** Stripe's saturated fuchsia/orange would break "calm, never casino" and would make AnyPay look like a Stripe clone. AnyPay's light uses its own action blue (258) at low chroma plus neutrals, and no status hue is ever used as decoration.

| Route | Base | Theme | Density | Lit field |
| --- | --- | --- | --- | --- |
| `/` landing | Stripe layout | System (light-first design) | Public, generous | Yes, hero only |
| `/preview` | Stripe layout | System | Public | Hero band only |
| `/pay/[id]` checkout | Stripe layout, Linear precision in the method list | System (must be excellent in dark) | Compact rows, generous page | QR card and top band only, never under amounts |
| `/receipt/[id]` | Paper document | System, prints light | Compact | No |
| `/auth/*` | Calm card | System | Compact | No (one faint band allowed) |
| `/dashboard/*` | Linear | System, dark-first tuning | Compact (14 / 36 / 44) | No |

---

## 3. Typography proposal

**Keep IBM Plex Sans and Plex Mono.** Reasons:
- Owner decision 2 picked them, and they cover ₦ (in `latin-ext`), tabular lining figures and an address-safe mono with a slashed zero (owner row 5).
- They are OFL, free for any use.
- Both references get their character from weight, tracking and two-tone setting rather than from the face itself. Plex can do all of that.
- A replacement would cost a re-verification of every money figure for no gain the references show.

**Change how display type is set:**

| Role | Now | Proposed | Why |
| --- | --- | --- | --- |
| Display width | `wdth` 85 (narrowed) | `wdth` 100 (normal) | The narrowed 600 heading reads cramped and heavy at 40 px (`refs/current/home-light.jpg`). Both references set headings at normal width. |
| Display weight | 600 | 500 for h1/h2/new display, 600 kept for h3–h6 titles | Linear's medium headline (`linear-00.5s-hero.jpg`) is calmer. Small titles need the 600 to hold up at 14–20 px. |
| Tracking | one value, −0.015em | Size-specific: display −0.025em, h1 −0.02em, h2 −0.015em, h3 −0.01em, body 0, micro +0.06em (kept) | Tracking must change with size (apple-design §15). |
| New `display` role | none | `clamp(2.5rem, … , 4rem)`, line-height 1.05, landing and closing CTA only | Stripe's once-per-page display (`stripe-17.5s-stats-band.jpg`). |
| Two-tone intro | none | A `lead-pair` pattern: strong sentence in `text`, continuation in `text-secondary` at the same size | Linear and Stripe both use it (`linear-12s-section-intro.jpg`, `stripe-33s-navy-section.jpg`). |
| Stat numerals | none | `stat` role: 40 px, weight 400, tabular, with a `caption` under it | `linear-41s-stats.jpg`. Only for real values, never made-up ones. |

**Considered and not recommended:** a separate display face (for example Instrument Sans, Bricolage Grotesque or Geist, all OFL). Each adds a second font request and would reverse owner decision 2 for a gain the references don't need. If the owner wants one anyway, Geist (OFL, through `next/font/google`, display only, 500/600) is the closest match to the references' heading feel. Its ₦ coverage is **not verified** in this session, and it would have to pass that check before use. Headings rarely carry ₦, but a fallback glyph in a hero amount would be visible.

**`next/font` loading plan:**
- `lib/site/fonts.ts` stays as it is: `IBM_Plex_Sans` with `subsets: ["latin", "latin-ext"]`, `display: "swap"`, `variable: "--font-plex-sans"`.
- Keep `axes: ["wdth"]` for one release so nothing that still reads `--font-widths-display` breaks. Drop the axis in Phase 2 once no rule uses `wdth` below 100. That cuts the variable font payload, and Phase 2 will measure it.
- Plex Mono stays at 400/500.
- `next/font` already emits a metric-matched fallback (`adjustFontFallback` defaults to on), which keeps the swap from shifting layout. `fix-layout-shift` checks this in Phase 4.
- Licence: SIL Open Font License 1.1 for both families.

---

## 4. Proposed token changes

`tokens.css` is untouched. Values are OKLCH. Every contrast figure below was computed (WCAG 2.1, colorjs.io) and is listed in [`phase-1-report.md`](phase-1-report.md).

### 4a. Neutrals and surfaces, dark (Linear depth model)

| Token | Current | Proposed | Why |
| --- | --- | --- | --- |
| `--colors-background` (level 0, page) | 0.17 0.004 255 | 0.145 0.004 255 | Closer to Linear's near-black (`#09080B` = 0.137), keeping AnyPay's cool hue. Text 17.1:1, muted 7.4:1. |
| `--colors-background-alt` (level 1, card) | 0.205 | 0.18 | One step up, as Linear's panel (1.07:1 above the page). Depth comes from the edge. |
| `--colors-background-muted` (level 2) | 0.24 | 0.215 | Keeps the 1.06–1.16 step rule (TOK-B8). |
| **new** `--colors-surface-3` (popover, menu) | — | 0.245 | Floating layers stay distinguishable from resting ones (brief). |
| **new** `--colors-surface-4` (dialog, command, toast) | — | 0.275 | Muted text still 5.6:1 here. |
| `--colors-border` dark | 0.27 | 0.235 | With the darker page this keeps the hairline at about 1.19:1, Linear's value, and *quieter* than today's 1.27:1, the direction owner rows 23–27 asked for. |
| `--colors-border-dark` dark | 0.54 | 0.54 (kept) | Still 3.7:1 on level 1: the control boundary stays compliant. |
| **new** `--colors-highlight-edge` | — | `oklch(1 0 0 / 0.04)` dark, `oklch(1 0 0 / 0.7)` light | A 1 px top inner highlight on raised surfaces: the "light catching the edge" that separates levels without shadow. |

### 4b. Neutrals, light (Stripe ink, paper)

| Token | Current | Proposed | Why |
| --- | --- | --- | --- |
| `--colors-background` | 0.97 0.004 255 | 0.985 0.003 255 | Closer to Stripe's near-white field (`#F8F9FE` = 0.983). |
| `--colors-background-alt` (paper) | 0.99 | 1 0 0 (white) | A white sheet on a near-white field, lifted by edge plus soft shadow (`stripe-10.5s-product-cards.jpg`). Step is 1.04:1, so the depth level carries the separation. |
| `--colors-background-muted` | 0.945 | 0.955 | Keeps muted text at 5.7:1 on it. |
| `--colors-text` | 0.22 0.012 255 | 0.2 0.02 258 | Navy-leaning ink, as Stripe's `#020623`, still a neutral (no new hue job). 17.3:1. |
| `--colors-text-secondary` | 0.42 0.012 255 | 0.45 0.03 255 | Slate-blue continuation tone for two-tone intros, as Stripe's `#456687`. 7.1:1. |
| `--colors-text-muted` | 0.48 0.012 | 0.48 0.012 (kept) | 6.3:1 on the new page. |

Action blue, focus, status and chart hues **do not change**. Status contrast is re-checked against the new surfaces in Phase 2, and the chart palette is re-run through the dataviz validator only if a surface it was validated on changes (it will: card surface, so it gets re-run).

### 4c. Depth: five levels instead of 62 shadow tokens

| Level | Used for | Light | Dark |
| --- | --- | --- | --- |
| 0 | Page | — | — |
| 1 | Cards, rows, table container | hairline `border` + `0 1px 2px` at 4% | `border` edge + top highlight, no shadow |
| 2 | Raised card, sticky bar | hairline + `0 2px 4px / 0 8px 24px -8px` | edge + highlight + `0 8px 24px -8px` black 40% |
| 3 | Popover, menu, select | hairline + `0 12px 32px -4px` at 10% | `surface-3` + edge + `0 12px 32px -4px` black 50% |
| 4 | Dialog, command palette, toast | hairline + `0 24px 48px -12px` at 18% | `surface-4` + edge + `0 24px 48px -12px` black 60% |

Each level is one token set: `--depth-N-shadow`, `--depth-N-border` and `--depth-N-highlight`. The existing source-named shadows (`--shadows-devl-*`, `--shadows-ndeko-*`, `--shadows-hb-*`, 77 source-prefixed tokens in total) would map onto these levels. That is what Q1 asks the owner.

### 4d. Radii (consolidated)

| Token | Current | Proposed | Why |
| --- | --- | --- | --- |
| `--radii-card` | 1.5rem | 1rem (dashboard), 1.25rem (public cards) | Both references keep cards smaller. 24 px reads consumer-soft on the users table. |
| `--radii-dialog` | 1.5rem | 1.25rem | Match public cards. Mobile sheet top corners stay 24 px. |
| Scale | 13 tokens + source extras (`cubby-lg`, `ndeko-md`, `spotlight`) | `xs 2 · sm 4 · md 6 · lg 10 · xl 12 · 2xl 16 · 3xl 20 · full` | One ladder. Source extras become aliases (Q1). |
| Buttons | pill | pill (kept) | Linear uses pill CTAs too, so the taut button's shape is consistent with the direction. |

### 4e. Type tokens

As in item 3: `--font-widths-display` 85 → 100, `--font-weights-h1/h2` 600 → 500, new `--font-sizes-display`, `--line-heights-display` 1.05, `--letter-spacings-display/-h1/-h2/-h3` replacing the single `--letter-spacings-heading`, and a new `stat` role.

### 4f. Spacing

No change to the 4 px base or to dashboard sizes. Fill the waiting tokens the public pages will now use: `--spacing-20` 5rem and `--spacing-32` 8rem (both already researched in the brief's TOK-B19 table), plus `--margins-section-2xl` = `--spacing-32` for landing section gaps.

### 4g. Motion presets (on top of the existing durations)

| Preset | Duration | Curve | Reduced | Used by |
| --- | --- | --- | --- | --- |
| `press` | fast 120 ms | out | 120 ms, no scale | buttons, rows (`scale(0.97)` on `:active`) |
| `hover` | fast 120 ms | `ease` | same | colour and wash changes, `(hover: hover)` only |
| `menu` | 0 ms open in dashboards, exit 140 ms | out | same | dashboard menus and command palette (Linear: keyboard and 100+/day surfaces don't animate in) |
| `popover` | overlay-enter 200 / exit 140 ms | out, origin-aware `scale(0.97)` + opacity | 120 ms fade | public popovers, selects, tooltips |
| `panel-swap` | 160 ms | smooth | 120 ms fade, no shift | content swapping inside one container: tabs, checkout steps, Stripe-style menu content |
| `sheet` | slow 320 ms | new `--timing-functions-drawer` `cubic-bezier(0.32, 0.72, 0, 1)` | 120 ms fade | mobile sheets, drawers |
| `count` | slower 480 ms | out | 0 ms | real value changes only (devl roll) |
| `hold` | real time | linear | same (time must look linear) | price-hold countdown |
| `signature` | ≤ 1200 ms settle, ≤ 4 s total | spring, no bounce | end state with ≤ 200 ms fade | the four Phase 4 moments only |

---

## 5. Signature material: the settle seam

**Idea:** AnyPay turns many pieces (whatever tokens a customer holds) into one settled amount. The brand mark already says this ("pieces become one", Split-leg A). The settle seam makes it a material: **a line drawn as separate segments that close up into one solid, lit stroke.**

- **At rest it is a hairline.** A 1 px seam along the top edge of the key surface (the checkout card, the receipt sheet, the landing hero card), in `accent` at low chroma with a soft glow below it, as if light is coming through a join in the paper. It is AnyPay's version of "depth by light", and it belongs to the logo, not to Stripe or Linear.
- **It carries state.** Unpaid: the seam is segmented. Part paid: some segments have joined. Paid: one solid line. That is the same story the receipt's join already tells (brief, BRA-B2).
- **The four Phase 4 moments use it:**
  - Landing opening: segments drift in and join under the hero amount example.
  - Checkout steps: the seam is the stepper.
  - Receipt: the PAID stamp lands on a closed seam.
  - Price hold: the existing segment meter drains along it, linear in time.
- **Constraints:** CSS and SVG only, colour from the action family (never green, which means success; the one exception is the price-hold meter itself, which row 47 keeps green with a text warning), never behind text or figures, and the static end state under reduced motion. No loops. It plays once per view or on a real state change.

Why this one and not a gradient field: a gradient is Stripe's signature, and a grid texture is a common template default (wow-web avoid-list). The seam comes out of AnyPay's own mark and job, and it passes the "twist test": it shows what the product does.

---

## 6. Asset list

| Asset | Status | Source |
| --- | --- | --- |
| Logo mark, lockup, wordmark, tile, favicon, app icon | Exists | `components/brand/`, `lib/brand/constants.ts`, `app/icon.tsx` |
| Open Graph cards (site, bill) | Exists | `components/brand/og-*.tsx` (Next image routes, owner row 13) |
| "Powered by CoinGecko API", GeckoTerminal logos | Exists, untouched | `public/brand/` (brand-kit files, stay exactly as they are) |
| Fonts | Exists | Plex Sans and Mono via `next/font/google` (OFL) |
| Icons | Exists | `@hugeicons/react` + `core-free-icons` (free tier licence) |
| Wallet icons (Phantom, Solflare…) | Exists at runtime | Supplied by `@solana/wallet-adapter` adapters as data URIs, so no files are added |
| Token icons | Partly: `logoUrl` is in the data shape, null in samples | Token metadata from the backend. Fallback stays the hashed identity tile (owner row 49) |
| Settle seam (hero, stepper, stamp base) | **Needed** | Owned procedural SVG/CSS, written in Phase 4 |
| Landing product visuals | **Needed** | Live components rendered with clearly labelled example data: naira amounts marked "Example", no USDC rate or token price shown as a number (no-fake-prices rule) |
| Empty-state illustrations | ~~Not needed~~ **Superseded by DECISIONS Q12:** needed, built | ~~Linear's lesson: product UI is the imagery~~ Owned procedural SVG, `components/illustration/` (`ILLUSTRATION.md`) |
| Photography, customer logos | Not used | — |
| Paid assets, Higgsfield generations | Not needed | — |

---

## 7. Open questions for the owner

Each question has a recommended answer. Work proceeds on the recommendation unless the owner says otherwise.

**Q1. Port fidelity vs one restyled system (clash with the port-exactly rule).** The brief's TOK-B10 and TOK-B11, `docs/port-fidelity.md` and owner rows 20, 21 and 48 say each ported source keeps its exact look: its own shadows, radii, edges and motion. Phase 3 asks to restyle every component from shared tokens. Both can't hold.
*Recommendation:* the owner signs off a new rule. Shared tokens decide surface, depth, radius, border and type, while each source keeps its **structure, behaviour, copy and anatomy** (what row 48 was protecting). Source-named tokens become aliases of the shared levels, so nothing breaks, and the port-fidelity table records "restyled by design system (row N)" instead of a mismatch. Record it as a new owner-decisions row that names rows 20, 21 and 48 and TOK-B10/B11.

**Q2. `/design` showcase vs row 45 ("No component specimen page from now on").** Row 45 deleted `/kit` and ruled that parts are checked on the pages that use them. Phase 3 asks for a `/design` page.
*Recommendation:* a **dev-only route** that returns `notFound()` when `NODE_ENV === "production"`, is excluded from the sitemap and is `noindex`. It reads only labelled example values, never a price. Pages remain the place parts are checked. The showcase is a reviewing aid for this design pass, which the owner can delete after the hackathon. Needs a new row that names row 45.

**Q3. Display type: keep Plex, set it differently?** *Recommendation:* keep Plex Sans and Mono (owner row 2). Change the display role to normal width, weight 500 and size-specific tracking (item 3). No second face.

**Q4. Checkout and receipt get the gradient light?** *Recommendation:* no. Landing only. Checkout gets the seam and generous layout, and the receipt stays paper (item 2, change 2).

**Q5. Dashboards dark-only?** *Recommendation:* no. Dark-first tuning (item 4a), both themes kept and the system default kept.

**Q6. Dark border lightness.** Rows 23–27 and 89 went back and forth on borders. *Recommendation:* dark `border` 0.235 on the new 0.145 page (1.19:1, Linear's measured hairline), quieter than today's 1.27:1. Light `border` stays at row 89's ndeko value.

**Q7. Card radius 24 → 16 px (dashboard) and 20 px (public).** This reverses row 47's "auth cards keep 24px", and with it the shared 24 px `--radii-card`. *Recommendation:* make the change. Both references use smaller corners, and the dense users table reads soft at 24 px.

**Q8. Menus in dashboards open with no animation.** Today the command palette and account menu animate in. *Recommendation:* open instantly and exit at 140 ms (Linear, and the frequency rule in emil-design-eng and animate). This touches ported motion, so it falls under Q1.

**Q9. Dev sample data shows rates and amounts unlabelled.** For example the receipt in dev shows "$1.00 = ₦1,367.60" with no sample label (`refs/current/receipt-light.jpg`). It is dev-only seed data, but screenshots of it could read as a mocked price. *Recommendation:* add a visible "Sample data" marker in dev mode in Phase 3, without touching price logic. That's Hckerson's area, so flag it rather than change it.

**Q10. A public header is gone (row 29).** The landing and checkout have no brand mark or way home (`refs/current/home-light.jpg`). *Recommendation:* the landing gets a minimal brand row (mark and wordmark linking home, no nav) as part of Phase 4's opening moment. This doesn't bring back the deleted header, so it needs the owner's OK.
