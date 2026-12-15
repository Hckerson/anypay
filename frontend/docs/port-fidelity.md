# Port fidelity tick-off

Every picked component is ported exactly as its original. This file lists every place a port departs from its source, and every rule that caused it. Work one row at a time, in order; the owner approves each before the next starts.

## How a row closes

A row turns ✅ only when all three hold:

1. **Value:** our value equals the original's (read from the source code), or the row names the hard rule that forces the difference.
2. **Proof:** a computed-style check (headless `getComputedStyle` on our element and the original's) shows the match.
3. **Guard:** for a skill rule, the reworded text is in place; for a component, the fidelity test covers the value so it cannot drift back.

States: ❌ open · ✅ closed · ⏸ owner-recorded (stays unless the owner reverses it) · ⚖ forced (a hard rule requires it; no action) · ➖ struck by the owner.

**Timing (owner row 19):** rows that differ only in milliseconds or a plain ease curve are struck (➖); ports keep the existing duration tokens. Spring and overshoot curves, removed motion, and timing bugs stay open.

**Range (owner row 20):** a value within 2px (size, spacing, radius, type, border, offset, stroke) or 10 percentage points (opacity) of the source counts as matching; rows whose only difference is inside the range are struck (➖).

## Part A: skill rules that overwrite picks

Fixed first, so repaired components cannot regress.

| ID | Rule | Fix (reword, not remove) | State |
| --- | --- | --- | --- |
| A1 | [SKILL.md:72](../.claude/skills/pagecraft/SKILL.md) "Write the brief first" fixes shape family, type sizes, density before any pick | Brief records colour jobs only up front; shape, type sizes, density come from the picked sources | ✅ |
| A2 | [01-token.md](../.claude/skills/pagecraft/layers/01-token.md) TOK-B11 "One shape language" | Shape comes from each picked source, carried as its own tokens; the brief only fills shapes no source covers | ✅ |
| A3 | [03-primitive.md](../.claude/skills/pagecraft/layers/03-primitive.md) PRI-B10 "Sizes are tokens" | Heights are tokens holding the source's own values; no snapping to an existing height | ✅ |
| A4 | [01-token.md](../.claude/skills/pagecraft/layers/01-token.md) TOK-B14 + [feel.md](../.claude/skills/pagecraft/feel.md) FEEL-B17 motion from existing tokens | Durations stay on the existing tokens (owner row 19). A source's spring or overshoot curve lands as a curve token with the source's value | ✅ |
| A5 | [03-primitive.md](../.claude/skills/pagecraft/layers/03-primitive.md) PRI-B14 overlay motion is the brief's | Overlay motion shape (scale, slide, overshoot, exit or none) is the source's; durations stay on tokens | ✅ |
| A6 | [03-primitive.md](../.claude/skills/pagecraft/layers/03-primitive.md) PRI-B3 hover tempo is the brief's | Hover treatment is the source's; its timing uses the duration tokens (decision 19) | ✅ |
| A7 | [01-token.md](../.claude/skills/pagecraft/layers/01-token.md) TOK-B10 "One depth recipe" | Shadows are the source's, carried as tokens | ✅ |
| A8 | [01-token.md](../.claude/skills/pagecraft/layers/01-token.md) TOK-B17 "Value concentration" | Never a reason to swap a source value for a nearby existing one | ✅ |
| A9 | [07-row.md](../.claude/skills/pagecraft/layers/07-row.md) ROW-B11 density from the brief | Density is the source's where one is picked | ✅ |
| A10 | [ui-sources.md](../.claude/agents/ui-sources.md) "Look": density "adapted to the project's tokens when the candidate lands" | Density lands as the source has it | ✅ |
| A11 | [ui-sources.md](../.claude/agents/ui-sources.md) "Token map" maps sizes and durations onto existing roles | Token map: colours to same-role tokens; durations to the existing duration tokens (owner row 19); every other value to a new token holding the source's exact value | ✅ |
| A12 | [SKILL.md:97](../.claude/skills/pagecraft/SKILL.md) step 4 "retoken with the token map" vs "keep its design" | Retokening may never change a rendered value; any change needs a named hard rule | ✅ |
| A13 | [SKILL.md:47](../.claude/skills/pagecraft/SKILL.md) brief values "applied the same way everywhere" | Brief values apply only where no picked source supplies one | ✅ |
| A14 | Brief shape table (TOK-B11) in [brief.md](brief.md) | Replace with the shapes the picked sources carry | ✅ |
| A15 | Claim that logical properties are forced: no lint rule exists | Stop citing it as forced; keep logical props (no visual change in left-to-right pages) | ✅ |
| A16 | Theme maps Tailwind names to project values (`text-sm` 13px, `text-base` 14/20, `rounded-lg` 10px, `rounded-xl` 14px, `shadow-lg` geometry), so pasted source classes render different values | Owner: names don't matter, values do. No rename; each port renders its source's values, tracked in its B rows (e.g. B4.4, B4.37, B4.84) | ➖ |
| A17 | Unlayered global `:focus-visible` outline in `globals.css` beats every source's `outline-none` and focus ring | Put it in a layer below utilities, so each source's own focus treatment wins | ✅ |
| A18 | Global reduced-motion rule forces every animation to 1ms, one iteration | Sources decide their own reduced-motion behaviour (taut's spinner keeps a slow spin) | ✅ |
| A19 | Port mapping sends `muted-foreground` to `text-secondary`, but the project alias (`globals.css`) is `text-muted` | Map shadcn names to their project aliases, never a neighbouring step | ✅ |
| A20 | Colour lint covers only `app/` and `components/`, not `lib/`; class strings moved to `lib/ui/` dodge it. Bracketed shadows and `color-mix` custom properties pass it everywhere | Extend the rule to `lib/ui/` and cover those forms, so "forced" means the same thing everywhere | ✅ |
| A21 | Owner row 90: one border role | Every resting edge from every source (devl, PanelUI, hyperblur, dgit, ndeko, karaui, cubby, taut) draws `--colors-border`, 8% text in both themes, replacing each source's own edge value (rows B3.24, B3.32–B3.37, B6.74, B6.85, B6.96–B6.99, B10.23, B13.33, B14.7, B14.17, B14.23, B15 edges). State edges keep the source's emphasis. Enforced by lint `starter/border-role` | ✅ |

**Part A applied 2026-12-13.** Skill and agent text: A1 [SKILL.md](../.claude/skills/pagecraft/SKILL.md) setup; A2, A4, A7, A8 [01-token.md](../.claude/skills/pagecraft/layers/01-token.md) TOK-B11, B14, B10, B17; A3, A5, A6 [03-primitive.md](../.claude/skills/pagecraft/layers/03-primitive.md) PRI-B10, B14, B3; A4 [feel.md](../.claude/skills/pagecraft/feel.md) FEEL-B17; A9 [07-row.md](../.claude/skills/pagecraft/layers/07-row.md) ROW-B11; A10, A11, A19 [ui-sources.md](../.claude/agents/ui-sources.md); A12, A13 [SKILL.md](../.claude/skills/pagecraft/SKILL.md) Build step and Look values; A14 [brief.md](brief.md) shape table, plus its popup, border and depth lines. A15: the claim was only in session briefs; SC-B8 applies only to right-to-left products. Code: A17 global `:focus-visible` moved into `@layer base` (proof: a tabbed link keeps its 2px outline, the input wrapper rings, the inner field shows none, `main` stays outline-free); A18 global 1ms reduced-motion override removed (proof: under emulated reduced motion the taut spinner orbits at 5s and the pull stops, as in the source); A20 colour lint widened to colour functions anywhere in brackets and applied to `lib/ui/` (lint clean, 90 style and rule tests pass).

**A14 question settled 2026-12-13:** WCAG 1.4.11 does not require a boundary on a control with visible content, so B4.31, B5.2, B5.21 and B5.38 keep the source edge. Checkbox, radio and switch off rings stay forced: there the ring is the only sign of the control.

## Part B: components

### B1. Public header, ndeko navbar-03

**Removed 2026-12-13 (owner decisions row 29).** The public header and its files (`public-header.tsx`, `header-shell.tsx`, `header-nav.tsx`, `header-link.tsx`, `header-mobile-nav.tsx`, `header-register.tsx`, `menu-toggle-icon.tsx`, `lib/ui/header.ts`) are deleted; the rows below are kept as the record of the port.

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B1.1 | Nav link placement | Left group: logo then links, `gap-6` | Left group: logo then links, `gap-6` (24px measured); links inside the left group | ✅ |
| B1.2 | Mobile menu | Hamburger below `md` (3 bars morph to X, 300ms), Popover `w-36` with link rows | Hamburger below `md` (32px, 3 bars morph to X: 315°/45°/135°, on the 200ms duration token, ease struck per row 19); Popover `w-36 p-1` (144px), 32px link rows; label flips Open/Close menu | ✅ |
| B1.3 | Content width | Full-bleed, `px-4 md:px-6` | Full-bleed, `px-4 md:px-6` (16px / 24px measured) | ✅ |
| B1.4 | Bar height | 64px (`h-16`) | 64px (`h-16`, measured) | ✅ |
| B1.5 | Active underline | Slides between links (motion `layoutId`, spring bounce 0, 0.3s; instant on reduced motion) | `motion.span` `layoutId` underline, `MOTION_SPRING` (bounce 0), `MotionConfig reducedMotion="user"`. Fix applied, proof pending: the only header link (`/preview`) has no route yet, so no link is ever active to measure | ❌ |
| B1.6 | Primary button | `h-8 px-3.5` 13px pill, drop shadow, inset highlight, 1px darker-primary ring, `hover:bg-primary/90`, `active:scale-[0.97]` | `h-8 px-3.5` 13px pill, `shadow-button` token (source shadow + inset highlight), 1px `primary-edge` ring (18% black mix; 15% white in dark), `hover:bg-primary/90`, `active:scale-97` (all measured or rule present) | ✅ |
| B1.7 | Register on mobile | Always visible | Visible at every width (still hidden on `/pay/[id]`, owner row 16) | ✅ |
| B1.8 | Sign-in ghost button | `h-8`, `rounded-md`, `hover:bg-foreground/5`, press scale 0.97 | `h-8`, `rounded-md` (6px), `hover:bg-wash-hover` (foreground 5%), press scale 0.97; no ripple | ✅ |
| B1.9 | Right group gap | 8px | 8px at every width (measured) | ✅ |
| B1.10 | Bottom border | Hairline (0.5px on 2× screens) | 1px | ➖ |
| B1.11 | Logo size and radius | 32px, 9px radius | 32px mark (`cn` now merges `size-mark`), 10px link radius (`rounded-lg`, within 2px) | ✅ |
| B1.12 | Nav semantics | Base UI `NavigationMenu` / `NavigationMenuLink` | Base UI `NavigationMenu` / `NavigationMenuItem` / `NavigationMenuLink` (`components/ui/navigation-menu.tsx`, renders `<nav>`) | ✅ |
| B1.13 | Link padding and radius | `px-0.5 rounded-sm` | `px-0.5 rounded-sm` (2px / 4px measured) | ✅ |
| B1.14 | Focus indicator | Links: 3px ring at 25%; buttons: `ring-2` offset 2 | Buttons: `ring-2` offset 2 (measured). Logo and links: 3px ring at full `focus` colour, not 25%: a 25% ring fails WCAG 1.4.11 (3:1) | ⚖ |
| B1.15 | Link colour transition | 150ms | 120ms | ➖ |
| B1.16 | Background | Transparent | Opaque (owner row 16) | ⏸ |
| B1.17 | Colours | `muted-foreground` / `foreground` / `primary` | Same-role tokens | ⚖ |

### B2. Footer, ndeko footers-01 + caliper site-footer

Files: [layout/public-footer.tsx](../components/layout/public-footer.tsx), [layout/footer-newsletter.tsx](../components/layout/footer-newsletter.tsx), [layout/footer-subscribed.tsx](../components/layout/footer-subscribed.tsx), [layout/footer-social.tsx](../components/layout/footer-social.tsx), [layout/footer-link.tsx](../components/layout/footer-link.tsx), [layout/footer-credits.tsx](../components/layout/footer-credits.tsx), [site/newsletter.ts](../lib/site/newsletter.ts), [ui/ndeko.ts](../lib/ui/ndeko.ts), `components/ui/ndeko-*.tsx`

Owner row 28: footers-01 replaces footers-02. Compared headless at 1440, dark and light, against [/view/blocks/footers/footers-01](https://ui.ndekocode.dev/view/blocks/footers/footers-01).

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B2.1 | Footer padding | `px-4 pt-16 pb-10 sm:px-6 lg:px-8` | Same classes | ✅ |
| B2.2 | Outer stack | `max-w-6xl flex-col gap-14` | `max-w-page` (the page-width token, 72rem, same as `max-w-6xl`) `flex-col gap-12`: 56px off the spacing scale, snapped to the 48px step (TOK-B13, owner row 30) | ⚖ |
| B2.3 | Top grid | `gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16` | Same; columns start at 661px in both | ✅ |
| B2.4 | Brand | Mark `size-6` + name, `text-sm` 14px semibold, `gap-2`, `rounded-md` 8px | Mark `size-6` + `SITE_NAME`, `text-base` (14px) semibold, `gap-2`, `rounded-ndeko-md` (8px) | ✅ |
| B2.5 | Tagline | `text-muted-foreground max-w-xs text-[13px]`, inherited 1.5 line height | `text-sm` (13px) on its role line height, `max-w-xs`, `text-muted-foreground`, from `FOOTER_TAGLINE`; the redundant `leading-normal` override dropped (SC-B1, owner row 30) | ✅ |
| B2.6 | Newsletter form | `AnimatedSize max-w-sm`, Field + Input + outline Button, validation, spinner, subscribed panel with StatusOrb, "Use another address", reduced-motion variants, 800ms simulated submit | All ported whole on `ndeko-*` primitives (`NdekoAnimatedSize`, `NdekoField`, `NdekoInput`, `NdekoButton`, `NdekoStatusOrb`); copy in `NEWSLETTER`, delay `NEWSLETTER_SUBMIT_DELAY_MS` | ✅ |
| B2.7 | Newsletter motion | Panel 200ms `[0.23,1,0.32,1]`; label spring bounce 0 / 0.3s; orb-arrive 280ms | Panel `MOTION_DURATION.normal` (200ms) on `MOTION_EASE.out`; spring kept exact; orb-arrive on `--durations-normal` (owner row 19) | ⚖ |
| B2.8 | Link nav | `grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4`, heading `text-xs font-medium` muted, list `gap-2` | Same; four AnyPay columns (Product, Resources, Account, Legal) in `FOOTER_CATEGORIES`, real routes where they exist, `#` otherwise | ✅ |
| B2.9 | Link row pitch | 32px (inherited 24px line + `gap-2`) | `leading-6` on the list: 32px measured | ✅ |
| B2.10 | Link style | `text-foreground/80 hover:text-foreground text-[13px] transition-colors` | `text-text-secondary hover:text-text text-sm` (13px), `transition-colors` on `--durations-fast`: foreground at 80% is off the text ladder, mapped to the secondary role (L 0.42 vs about 0.38 light; 0.80 vs about 0.79 dark) (TOK-B1, owner row 30). Links grow to 44px on coarse pointers (PRI-B11) | ⚖ |
| B2.11 | Bottom row | `flex-col-reverse gap-4 sm:flex-row sm:justify-between`, copyright `text-xs` muted | Same, `text-caption` muted, `copyrightLine()` | ✅ |
| B2.12 | Social buttons | Ghost `size=icon` buttons, `text-muted-foreground`, `-ms-2 gap-1 sm:ms-0`, GitHub / X / LinkedIn | `NdekoButton` ghost icon rendered as `<a>` with link role; GitHub (repo), X and LinkedIn (`#`) in `SOCIAL_LINKS`; Lucide glyphs swapped for Hugeicons | ⚖ |
| B2.13 | Current-page link state | None | `aria-current="page"` kept (owner row 22) with a visible state: full `text` colour, medium weight, underline, so it is not colour alone (CHR-B1, owner row 31) | ⚖ |
| B2.14 | Focus indicator | 3px ring at 25% | 3px ring at full `focus` colour on brand and links: a 25% ring fails WCAG 1.4.11 (3:1). Control and button rings follow the `NDEKO_CONTROL` / `ndekoButtonVariants` map | ⚖ |
| B2.15 | Colours | shadcn names | Same-role tokens; button rings use `ndeko-primary-ring` / `ndeko-error-ring` tokens in place of bracketed `color-mix` (lint) | ⚖ |
| B2.16 | Legal bar | caliper: full-bleed bar, own `border-t border-border`, `py-4 px-4 sm:px-6`, `justify-between`, wraps | Unchanged | ✅ |
| B2.17 | Font | Their sans | Project sans, so text widths differ by a few px and the newsletter description fits on one line | ➖ |
| B2.18 | Newsletter field boundary | `ring-foreground/12` (`/15` dark) | Same: `ring-foreground/12`, `dark:ring-foreground/15`, the source's exact edge on the foreground alias (owner row 56, ndeko's own edge; A14 settlement). An earlier mapping to `ring-border` lost the edge in dark and is corrected | ✅ |
| B2.19 | Touch targets | Field, buttons and icon buttons 28–36px at every pointer | `NDEKO_CONTROL_SIZES` and `ndekoButtonVariants` sizes grow to 44px (`touch-min`) on coarse pointers; brand and nav links get `min-h-target-min`, 44px on coarse pointers (PRI-B11, owner row 30) | ⚖ |
| B2.20 | After subscribing | Focus falls to the page; the status panel is mounted with its text (`role="status"`) | `announce(NEWSLETTER.subscribed)` through the app announcer, focus moves to "Use another address"; "Use another address" returns focus to the field (FEEL-B16, owner row 30) | ⚖ |
| B2.21 | Disabled and label | `opacity-50`; label `text-sm font-medium leading-none` | `opacity-disabled` token (same 0.5); label on the `text-label` role (13px / 18px / 500) (PRI-B7, SC-B2, owner row 30) | ⚖ |
| B2.22 | Subscribed panel spacing | `gap-0.5`, link `py-0.5` | `gap-(--gaps-xs)` and `py-1` (4px, the nearest scale step, within 2px) (TOK-B13, owner row 30) | ➖ |
| B2.23 | Subscribe busy width | Button widens from "Subscribe" to spinner + "Subscribing" on the label spring | Width held at the resting label's (87px): while busy the label is hidden and the spinner takes its place in the same grid cell, "Subscribing" kept as screen-reader text; the source's label spring is dropped (PRI-B6, owner rows 32 and 34) | ⚖ |
| B2.24 | Newsletter width | Before measuring, `AnimatedSize` animates both axes to `auto`, leaving an inline `width: auto` that beats `w-full`; in the `items-start` column the form then sizes to its content, so the field shrinks 70px when the error replaces the description | Only the animated axis is set to `auto` (`ndeko-animated-size.tsx` `targetOf`); the form fills `max-w-sm` and the field holds its width through error, busy and subscribed (measured every frame at 1440 and 390) | ⚖ |

### B3. Dashboard frame, hyperblur nav-app-header

Files: [layout/dashboard-header.tsx](../components/layout/dashboard-header.tsx), [layout/dashboard-tabs.tsx](../components/layout/dashboard-tabs.tsx), [layout/dashboard-crumbs.tsx](../components/layout/dashboard-crumbs.tsx), [layout/notifications-bell.tsx](../components/layout/notifications-bell.tsx), [layout/notification-row.tsx](../components/layout/notification-row.tsx)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B3.1 | Status pill | Emerald border 25% and fill 8%, `#047857` text, 11.5px / 600, emerald dot with 1.8s ping | Fix applied, proof pending: needs sign-in. `success` role: border 25%, fill 8%, text, 12px / 600 (within 2px of 11.5), dot with 1.8s `animate-status-ping` (off on reduced motion); hidden below the 600px container width | ❌ |
| B3.2 | Logo tile | 30px tile, 9px radius, dark gradient, inset highlight and shadow, white glyph | Fix applied, proof pending: needs sign-in. 30px tile (`size-7.5`), 10px radius (within 2px), `tile-from`→`tile-to` 135° gradient, `shadow-tile` (inset highlight and drop), white 16px mono mark | ❌ |
| B3.3 | Underline glow | Accent bar, `blur(5px)`, opacity 0.55 | Fix applied, proof pending: needs sign-in. Accent bar under the line: inset 30%, `-top-0.5 h-1`, `blur-xs` (4px, within 2px), opacity 0.55 | ❌ |
| B3.4 | Workspace crumb | 20px gradient tile with initial; switcher chevrons; 3 levels | Ported (owner row 24): merchant name on a 20px amber-to-red gradient tile with its initial, up-down chevrons on the first and last crumb, 3 levels: merchant / Dashboard / current page (measured in a shot on /kit) | ✅ |
| B3.5 | Sticky | Not sticky | Removed (owner row 21). Header is not sticky (measured `position: static`) | ✅ |
| B3.6 | Top row height | 60px | Fix applied, proof pending: needs sign-in. 60px (`h-15`) | ❌ |
| B3.7 | Top row padding and gap | 20px, 12px at ≤600px, gap 6px there | Fix applied, proof pending: needs sign-in. `px-5` gap 10px; `px-3` gap 6px below the 600px container width | ❌ |
| B3.8 | Responsive triggers | Container queries at 860px and 600px; mid crumbs hidden ≤600px | Fix applied, proof pending: needs sign-in. Header is a `@container`; 860px (`bar-mid`): create link collapses to its icon; 600px (`bar-narrow`): status hidden, mid crumbs hidden, padding and gap shrink. Breakpoints compile (checked in served CSS) | ❌ |
| B3.9 | Crumb entrance | Plays once on mount | Fix applied: crumbs keyed by level, so a tab change keeps the crumb mounted. Proof pending: needs a signed-in dashboard| ❌ |
| B3.10 | Crumb link type | 14px / 500 | 13px / 500 | ➖ |
| B3.11 | Crumb link radius and gap | 8px, gap 8px | Fix applied, proof pending: needs sign-in. 10px radius (within 2px of 8), gap 8px | ❌ |
| B3.12 | Crumb slash colour | Light (`#d4d4d4`) | Fix applied, proof pending: needs sign-in. `border` (oklch 0.875, the `#d4d4d4` step) | ❌ |
| B3.13 | Tab text colour | `#737373` (muted) | Fix applied, proof pending: needs sign-in. `muted-foreground` (`text-muted`) | ❌ |
| B3.14 | Tab gap | 7px | 6px | ➖ |
| B3.15 | Underline duration | 420ms | 200ms | ➖ |
| B3.16 | Hover pill motion | Transform and width 0.25s `cubic-bezier(.3,1,.4,1)`, opacity 0.15s | All 200ms ease-out | ➖ |
| B3.17 | Hover pill, tab and bell radius | 8px, 8px, 10px | Fix applied, proof pending: needs sign-in. 10px on hover pill, tab and bell (`rounded-lg`; 8px within 2px) | ❌ |
| B3.18 | Hover pill on touch | Lines up with 32px tab | Fix applied, proof pending: needs sign-in. Pill grows to 44px at `top-0` on coarse pointers, so it lines up with the 44px tab | ❌ |
| B3.19 | Reduced motion | Every animation and transition off | Fix applied, proof pending: needs sign-in. Hover pill fade, tab, crumb, bell and create-link colour transitions, crumb entrance and status ping all off on reduced motion | ❌ |
| B3.20 | Active count chip text | Accent | Fix applied, proof pending: needs sign-in. `accent` text on `accent/12` fill | ❌ |
| B3.21 | Unread badge | Inside button (top 5px, right 5px), 15px, 9px / 700 | Fix applied, proof pending: needs sign-in. Inside the button (`top-1.25 end-1.25`, 5px), 15px (`h-3.75 min-w-3.75`), 2px ring, `accent` fill, 11px / 700 (within 2px of 9px), 11px line height | ❌ |
| B3.22 | Bell icon size | 17px | 16px | ➖ |
| B3.23 | Bar fill opacity | 0.92 | 0.90 | ➖ |
| B3.24 | Search slot | 260×36 search button, 10px radius, ⌘K hint, collapses ≤860px | Ported (owner row 24): 260×36 (`w-65 h-9`), 10px, page-grey fill on the white bar, ⌘K / Ctrl K key cap, collapses to a 36px icon under 860px (edge in B3.33); opens the PanelUI command palette (Create an invoice + tabs; measured: palette opens with 4 items) | ✅ |
| B3.25 | Account menu | Gradient avatar and own menu | dgit account menu (owner row 12) | ⏸ |
| B3.26 | Bell panel and rows | Bell calls a handler, no panel | Popover with rows (owner row 18) | ⏸ |
| B3.27 | Underline easing | Overshoot curve | Ease-out (owner row 11) | ⏸ |
| B3.28 | Tab type size | 13.5px | 13px (a new type token can hold 13.5px once A11 is reworded) | ➖ |
| B3.29 | Landmark | One `nav` around everything | `header`, crumbs `ol`, tabs `nav` | ⚖ |
| B3.30 | Tab and bell on touch | 32px, 36px | 44px | ⚖ |
| B3.31 | Colours | Hex values | Same-role tokens (owner row 11) | ⚖ |
| B3.32 | Bar bottom edge | `1px solid rgba(0,0,0,.08)` | `border-foreground/8`, the source's exact alpha on the foreground alias in both themes (owner rows 76–77; it had been `border-border`, rgb(199,201,203) in light, about 20% black, and rgb(37,39,40) on the rgb(22,23,25) bar in dark). Measured at 2x: light text at 8%, dark text at 8% | ✅ |
| B3.33 | Search edge and hover | `rgba(0,0,0,.09)`, hover `rgba(0,0,0,.16)` | `border-foreground/9`, hover `border-foreground/16` (was `border-border`, hover `border-dark/50`). Measured 9% both themes | ✅ |
| B3.34 | Search key cap edge | `rgba(0,0,0,.1)`, 2px bottom | `border-foreground/10`, `border-b-2` (was `border-border`). Measured 10%, 1/1/2/1px | ✅ |
| B3.35 | Bell edge | `rgba(0,0,0,.09)` | `border-foreground/9` (was `border-border`). Measured 9% both themes | ✅ |
| B3.36 | Unread badge ring | 2px `#fff`, the bell's own fill | 2px `border-background-alt`, the bell's own fill (was `border-background`, the page grey, a visible step against the bell) | ✅ |
| B3.37 | Crumb slash colour in dark | Light only (`#d4d4d4`) | `text-foreground/17`: hyperblur's grey as its alpha on white, so it keeps the same weight in dark (owner row 88; was `text-border`, about 1.2:1 in dark) | ✅ |

### B4. taut: button, input, dialog, alert dialog, collapsible, toast, skeleton, spinner

Behaviour breaks, fix first: B4.1, B4.2, B4.27, B4.28, B4.70.

**Button + morph + ripple** · [ui/button.tsx](../components/ui/button.tsx), [ui/ripple.tsx](../components/ui/ripple.tsx), [ui/button-variants.ts](../lib/ui/button-variants.ts), [ui/ripple.ts](../lib/ui/ripple.ts)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B4.1 | Ripple press easing | `cubic-bezier(0.2, 0, 0, 1)` | `var(--timing-functions-out)`, which the Web Animations API rejects: likely no ripple, an error per press (unverified in a browser) | ✅ |
| B4.2 | Hover wash cleanup | Effect cleanup calls `setHover(false)` | Removed; wash can stick when the button turns loading or disabled | ✅ |
| B4.3 | Focus indicator | `ring-2 ring-ring ring-offset-2 ring-offset-background` | `ring-2 ring-focus ring-offset-2 ring-offset-background`, `outline-none` (measured: 2px background gap, then the ring) | ✅ |
| B4.4 | Label size | 14px; lg/xl 16/24 | 14/20 (`text-base`); lg/xl 16/24 (`text-lg`); xs 12px (measured on /kit) | ✅ |
| B4.5 | Disabled opacity | 38% | 38% (measured) | ✅ |
| B4.6 | secondary / tonal | `bg-secondary text-secondary-foreground` | `bg-secondary text-secondary-foreground`, unselected `bg-muted` (measured background-muted / text) | ✅ |
| B4.7 | outline selected | `bg-secondary text-secondary-foreground` | `bg-secondary text-secondary-foreground` (rule present in served CSS; no selected specimen on /kit) | ✅ |
| B4.8 | elevated background | `color-mix(card, primary 5%)` | `elevated` token: `color-mix(in oklab, background-alt, primary 5%)` (measured) | ✅ |
| B4.9 | elevated text | `text-primary` | `text-primary` (measured) | ✅ |
| B4.10 | elevated shadows | MD3 level 1; hover level 2 | `shadow-level-1`, hover `shadow-level-2` tokens holding the MD3 values (measured level 1) | ✅ |
| B4.11 | elevated transition | Morph handles box-shadow | Extra `transition-shadow` 120ms, runs under reduced motion | ✅ |
| B4.12 | link | `text-primary` | `text-primary` (measured) | ✅ |
| B4.13 | Morph radius transition | 250ms spring | 200ms spring | ➖ |
| B4.14 | Morph shadow transition | 150ms `cubic-bezier(0.2,0,0,1)` | 200ms spring | ➖ |
| B4.15 | Press durations | 120ms, 100ms | 120ms both | ➖ |
| B4.16 | GRAD font axis | `GRAD 0`, `-50` on press | `GRAD 0`, `-50` on press (measured `"GRAD" 0`; press rule in served CSS) | ✅ |
| B4.17 | Ripple grow | 450ms | 480ms | ➖ |
| B4.18 | Ripple curve value | (0.2,0,0,1) | (0.22,1,0.36,1) | ➖ |
| B4.19 | Ripple fade-out | 375ms | 320ms | ➖ |
| B4.20 | Minimum press | 225ms | 200ms | ➖ |
| B4.21 | Hover transition | 150ms | 120ms | ➖ |
| B4.22 | Ripple fade-in | 75ms | 72ms | ➖ |
| B4.23 | `willChange` | transform, opacity | `willChange: transform, opacity` (measured on a live ripple) | ✅ |
| B4.24 | Static-parent fix | Sets `position: relative` | Sets `position: relative` on a static parent | ✅ |
| B4.25 | Ripple API | color / duration / opacity / hoverOpacity / hoverDuration / minimumPressDuration props, default export | color / duration / opacity / hoverOpacity / hoverDuration / minimumPressDuration props (defaults on the duration tokens), default export | ✅ |
| B4.26 | Shape, heights, radii, spring, outline border | — | Restored 2026-12-13 | ✅ |

**Input** · [ui/input.tsx](../components/ui/input.tsx), [ui/input-variants.ts](../lib/ui/input-variants.ts)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B4.27 | Inner field outline | `outline-none` suppresses it | Global `:focus-visible` beats it: likely a second ring (unverified) | ✅ |
| B4.28 | Focus | `focus-within` 2px inset primary shadow | `focus-within` 2px inset `primary` ring (measured `0 0 0 2px inset` primary) | ✅ |
| B4.29 | Default shape | Pill | Pill (measured 9999px) | ✅ |
| B4.30 | Heights | 40 / 48 / 36px | 40 / 48 / 36px (`h-10` / `h-12` / `h-9`; default measured 40px) | ✅ |
| B4.31 | Resting edge | 1px inset shadow; filled `border`, outline `input` | 1px inset ring as the source: filled `border`, outline `input` (measured filled ring = `border`). WCAG 1.4.11 does not force this: the guidance says a control with visible content (text, value or icon) needs no boundary. | ✅ |
| B4.32 | Shape radii | rounded 12px, square 8px | 10px, 6px | ➖ |
| B4.33 | Invalid | 2px inset destructive shadow replacing focus | 2px inset `error` ring, `!` so it replaces focus (measured) | ✅ |
| B4.34 | Autofill background | `color-mix(bg, fg 8%)` | `autofill` token `color-mix(in oklab, background, text 8%)` (rule in served CSS) | ✅ |
| B4.35 | Disabled opacity | 38% | 38% (measured) | ✅ |
| B4.36 | Icon size | 18px | 16px | ➖ |
| B4.37 | Font, sm | 14px | 13px | ➖ |
| B4.38 | Touch | Nothing | Nothing (touch height and `text-lg` gone) | ✅ |
| B4.39 | Button-in-input radius | 0.5 / 0.375rem; pill and round inherit | rounded 10px (`radii-lg`, within 2px of 8), square 6px (`radii-md`); pill and round inherit (rules in served CSS) | ✅ |
| B4.40 | Badge-in-input radius | lg / md | lg / md (`rounded-lg` / `rounded-md`) | ✅ |
| B4.41 | Placeholder | `muted-foreground/72` | `muted-foreground/72` (rule in served CSS) | ✅ |
| B4.42 | File button text | 14/500 | 14/20 / 500 (`file:text-base file:font-medium`) | ✅ |
| B4.43 | `className` type | Base UI | Narrowed to `string`: the class lands on a plain `span`, which cannot run a Base UI state function; the wider type would pass a function through to the DOM | ⚖ |
| B4.44 | Ghost button and file colours | `muted-foreground` | `muted-foreground` (rules in served CSS) | ✅ |
| B4.45 | Filled fill, `focus:outline-none` removal, lib split | — | Same-role token; lint rule; structure | ⚖ |

**Dialog** · [ui/dialog.tsx](../components/ui/dialog.tsx), [ui/dialog.ts](../lib/ui/dialog.ts)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B4.46 | Popup radius | 24px; mobile `rounded-t-3xl` | 24px (`rounded-dialog` token); mobile `rounded-t-dialog` (measured 24px, and 24 24 0 0 at 390) | ✅ |
| B4.47 | Open motion curve | Overshoot spring on scale and translate | `dialog-spring` curve token holding the source `linear()` on scale and translate, ease-out on opacity, out on exit; durations stay on tokens (measured) | ✅ |
| B4.48 | Exit motion | 150ms ease-out | 140ms out | ➖ |
| B4.49 | Shadow | Tailwind `shadow-lg` | `shadow-dialog` token holding Tailwind `shadow-lg` (measured) | ✅ |
| B4.50 | Backdrop timing | 150ms ease-out both ways | 200 / 140ms out | ➖ |
| B4.51 | Backdrop z-index | 50 | 50 (`modal`, measured) | ✅ |
| B4.52 | Icon tile radius | 16px | 14px | ➖ |
| B4.53 | Title tracking | −0.025em | −0.015em | ➖ |
| B4.54 | Description size | 14px | 13px | ➖ |
| B4.55 | Panel text size | 14px | 13px | ➖ |
| B4.56 | Panel scrollbar thumb | `color-mix(popover, muted-fg 35%)` | `scrollbar-thumb` token `color-mix(in oklab, background-alt, text-muted 35%)` (rule in served CSS) | ✅ |
| B4.57 | Close icon stroke | 2 | 1.5 | ➖ |
| B4.58 | Popup outline | Suppressed | Suppressed: `outline-none` beats the base-layer `:focus-visible` (measured none on a focus-visible popup) | ✅ |
| B4.59 | Root / Portal | Re-exported primitives | Removed (owner row 21). `Dialog` and `DialogPortal` are the Base UI parts re-exported (measured: dialog opens, no `data-slot="dialog"`) | ✅ |
| B4.60 | Icon tile fill | 14% primary mix | `dialog-icon` token `color-mix(in oklab, background-alt, primary 14%)` | ✅ |
| B4.61 | Description and panel colour | `muted-foreground` | `muted-foreground` (measured) | ✅ |
| B4.62 | Backdrop colour, popup colours, X icon, file split, viewport z | — | Owner palette; Hugeicons; 150-line cap; equal | ⚖ |

**Alert dialog** inherits B4.46–B4.61 through the shared dialog classes; it closes when they close. Extra: Root / Portal wrappers (B4.63 ❌).

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B4.63 | Root / Portal | Re-exports | Removed (owner row 21). `AlertDialog` and `AlertDialogPortal` re-exported, as in the source | ✅ |

**Collapsible** · [ui/collapsible.tsx](../components/ui/collapsible.tsx)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B4.64 | Open height curve | Overshoot spring (peaks 1.02) | `collapse-spring` curve token holding the source `linear()` (peaks 1.02) on height, ease-out on opacity, out on close (measured) | ✅ |
| B4.65 | Open opacity | 200ms `ease` | 200ms out | ➖ |
| B4.66 | Close | 200 / 150ms ease-out | 120ms both, out | ➖ |
| B4.66a | Demo layout | taut `p-collapsible-1`: card with header (title, description, tonal `icon-sm` chevron that flips when open), panel rows divided by separators with `sm` secondary badges | Ported as `kit-disclosure` with AnyPay rows; taut `card` and `badge` ported alongside (`components/ui/card.tsx`, `badge.tsx`, `lib/ui/card.ts`, `badge.ts`): 24px `card` radius, `bg-muted` / dark `bg-card`, title 18/24, description 14/20, badge tints as tokens since lint bans inline `color-mix`; `bg-accent` hover maps to `wash-hover` (shadcn hover surface). Measured: 24px, 18px title, 3 badges, opens by default. `CardFrame` parts ported too (frame, header, title, description, action, panel, footer, and the `CardContent` / `CardFrameContent` aliases) | ✅ |

**Toast** · [ui/toast.tsx](../components/ui/toast.tsx), [ui/toast-icon.tsx](../components/ui/toast-icon.tsx), [ui/anchored-toast.tsx](../components/ui/anchored-toast.tsx), [ui/toast.ts](../lib/ui/toast.ts)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B4.67 | Radius | 16px | 14px | ➖ |
| B4.68 | Edge | 1px primary-tinted ring (22% / 32%) | 1px `toast-ring` (22% light / 32% dark primary mix into background-alt), no border (measured) | ✅ |
| B4.69 | Shadow | `0 4px 8px 3px /.15, 0 1px 3px /.3` | `shadow-toast` token holding the source stack (measured) | ✅ |
| B4.70 | Anchored reduced motion | `motion-reduce:transition-none` | Removed; still animates | ✅ |
| B4.71 | Enter motion curve | Overshoot spring on transform | `overshoot` curve token on transform, ease-out on opacity and height (measured) | ✅ |
| B4.72 | Exit duration | Same as enter | 140ms override | ➖ |
| B4.73 | Content fade | 250ms default curve | 200ms out | ➖ |
| B4.74 | Title size | 14px | 13px | ➖ |
| B4.75 | Icon stroke | 2 | 1.5 | ➖ |
| B4.76 | Extra `data-slot` | None | Removed (owner row 21). No `toast` or `toast-content` slot (measured: toast fires, no `data-slot="toast"`) | ✅ |
| B4.77 | Extra API | — | Removed (owner row 21). Exports now match the source: `ToastProvider`, `AnchoredToastProvider`, `ToastPrimitive`, and the two managers. The managers keep their `<ToastData>` type (owner row 22): without it `toast.data` is an unchecked `any`. Viewports are not exported; `useToast` (no consumers) deleted | ⚖ |
| B4.78 | Anchored radius | 12 / 16px | 10 / 14px | ➖ |
| B4.79 | Anchored edge and shadow | Primary-tinted ring, custom shadow | `toast-ring` edge and `shadow-toast`, no border (measured) | ✅ |
| B4.80 | Anchored motion curve | Overshoot spring both ways | `overshoot` both ways, `scale-95` and fade, on the 200ms token (measured) | ✅ |
| B4.81 | Description colour | `muted-foreground` | `muted-foreground` (measured) | ✅ |
| B4.82 | Toast z-index | 60 | `popover` 60 | ✅ |
| B4.83 | Colours, icons, lib split, centring, logical positions | — | Same-role; Hugeicons; structure; equivalent | ⚖ |

**Skeleton** · [ui/skeleton.tsx](../components/ui/skeleton.tsx)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B4.84 | Radius | 8px | 10px (theme `rounded-lg`, see A16) | ➖ |
| B4.85 | `SkeletonProps` export | Exported | Exported (`SkeletonProps`) | ✅ |
| B4.86 | Colour | `color-mix(card, fg 8%)` | `skeleton` token, same role | ⚖ |

**Spinner** · [ui/spinner.tsx](../components/ui/spinner.tsx)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B4.87 | Reduced motion | Outer 5s spin keeps running | Global 1ms rule freezes it into a static arc (see A18) | ✅ |
| B4.88 | `SpinnerProps` export | Exported | Exported (`SpinnerProps`) | ✅ |
| B4.89 | `spin` keyframes | Emitted by `animate-[spin_…]` | `@keyframes spin` declared in globals.css beside `spinner-orbit`, so it no longer leans on the status tag (served CSS has it; spinner measured `animation-name: spin`) | ✅ |
| B4.90 | `@property`, `taut-pull`, easings | — | Identical values in globals.css | ⚖ |

### B5. cubby: field, textarea, select, switch, checkbox, radio group; iandefined segmented control

Behaviour breaks, fix first: B5.1, B5.27, B5.40, B5.75–B5.77.

**Field** · [ui/field.tsx](../components/ui/field.tsx), [ui/input-variants.ts](../lib/ui/input-variants.ts)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B5.1 | Control focus ring | Inset `outline-ring` 2px, -1 offset, 100ms | Selector never matches the control; only global +2px outline, no transition | ✅ |
| B5.2 | Control border | `border-transparent` | `border-transparent` as the source (measured). WCAG 1.4.11 does not force this: the guidance says a control with visible content (text, value or icon) needs no boundary. | ✅ |
| B5.3 | Control radius | 12px (`rounded-lg`) | 6px | ✅ |
| B5.4 | Control height | 40px, 36px on fine pointers from `sm` | 36px; 44px on touch | ✅ |
| B5.5 | Control padding | `px-3 py-2` | `px-4`, no py | ✅ |
| B5.6 | Control invalid | `outline-destructive` 2px, -1 offset | `border-error ring-1 ring-inset` | ✅ |
| B5.7 | Control font size | 16px, 14px on fine pointers from `sm` | 14px; 16px on touch | ✅ |
| B5.8 | Control transitions | Colour and outline changes fade | Removed: changes are instant (autofill hack only) | ✅ |
| B5.9 | Selection colours | `selection:bg-primary` + foreground | Dropped | ✅ |
| B5.10 | File-input styling | `file:h-7 rounded-md text-sm font-medium…` | Dropped | ✅ |
| B5.11 | Control weight | `font-normal` | Dropped | ✅ |
| B5.12 | Disabled opacity | 60% | 50% | ✅ |
| B5.13 | Added control rules | Plain `flex` | `inline-flex`, svg/button/badge rules, shape variants added | ✅ |
| B5.14 | Label type | 14/20/500 | 13/18/500 | ➖ |
| B5.15 | Description colour | `muted-foreground` | `muted-foreground` (measured) | ✅ |
| B5.16 | Description and error size | 14px | 13px | ➖ |
| B5.17 | Error fade | 140ms, default ease | 120ms, out curve added | ➖ |
| B5.18 | Error slot | 140ms `ease-out-expo` | 120ms out curve | ➖ |
| B5.19 | Error slot reduced motion | `motion-reduce:transition-none` | `motion-safe:` gating: same result (no transition under reduced motion) | ✅ |
| B5.20 | Fill, label and error colours | `bg-input`, `foreground`, `destructive` | Same-role tokens | ⚖ |

**Textarea** · [ui/textarea.tsx](../components/ui/textarea.tsx)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B5.21 | Border | `border-transparent` | `border-transparent` as the source (measured). WCAG 1.4.11 does not force this: the guidance says a control with visible content (text, value or icon) needs no boundary. | ✅ |
| B5.22 | Radius | 12px | 6px | ✅ |
| B5.23 | Invalid | `outline-destructive` 2px, -1 offset | `border-error ring-1 ring-inset`, duplicated | ✅ |
| B5.24 | Font size | 16 / 14px | 14 / 16px on touch | ➖ |
| B5.25 | Outline transition | Focus outline fades in | Removed: instant | ✅ |
| B5.26 | Disabled | 60% | 50% | ➖ |
| B5.27 | Focus ring | Inset `outline-ring` 2px, 100ms | Removed; global outline only | ✅ |
| B5.28 | Outline variant fill | Card (white) | Page background | ✅ |
| B5.29 | Outline variant border | 10% foreground | `border-dark` | ✅ |
| B5.30 | Text colour | Inherited | `text-text` added | ✅ |
| B5.31 | Fill, placeholder, `Field.Control` routing | — | Same-role tokens; label association | ⚖ |

**Select** · [ui/select.tsx](../components/ui/select.tsx), [select-trigger.tsx](../components/ui/select-trigger.tsx), [select-content.tsx](../components/ui/select-content.tsx), [select-item.tsx](../components/ui/select-item.tsx), [ui/select-styles.ts](../lib/ui/select-styles.ts)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B5.32 | Popup surface | `elevatedSurface(3,3)`: surface-3 fill, 4.5% ring + two drops, rim, `--popup-surface` var | `bg-popover` (same-role for surface-3), `shadow-surface-3` (4.5% ring + two drops; dark 8% / 18% / 16%), `after:` rim `shadow-surface-rim-3`, `--popup-surface` var; no border (measured) | ✅ |
| B5.33 | Popup radius | 14px | 14px (`rounded-xl`, measured) | ✅ |
| B5.34 | Popup animation scale | 0.97 | 0.97 (`scale-97` on start and end), on the fast duration token, ease struck (row 19) | ✅ |
| B5.35 | `side=none` duration | 50ms | 120ms | ➖ |
| B5.36 | Scroll area | ScrollArea with fade edges, custom scrollbar, gutter / persist / hide / native props | Ported `ScrollArea` (Base UI root, viewport, content; fade-edge masks; idle-fading 6px scrollbar on the `scrollbar` token; gutter / persist / hide / native props; native path with scroll-driven fade keyframes and fallback), used by Select with `fadeEdges` on. Measured: 320px cap, masks on, item pick still works. Dev-only console warnings for bad prop pairs left out | ✅ |
| B5.37 | `level` / `shadowLevel` props | Present, default 3 | Removed. Needs the owner: the props pick from an 8-step surface ladder (surface-1…8 fills, shadows, rims) that the brief does not define; the project has one popup surface | ❌ |
| B5.38 | Trigger border | `border-transparent` | `border-transparent` as the source (measured); the trigger shows its value and chevron. WCAG 1.4.11 does not force this: the guidance says a control with visible content (text, value or icon) needs no boundary. | ✅ |
| B5.39 | Trigger radius | 12px | 6px | ✅ |
| B5.40 | Trigger focus ring | Inset 2px, 100ms expo | Removed; global outline only | ✅ |
| B5.41 | Trigger height (default) | 40px, 36px on fine pointers | 36px always | ✅ |
| B5.42 | Trigger height (sm) | 36 / 32px | 32px | ✅ |
| B5.43 | `lg` size | None | Removed (owner row 21). Select trigger and content have `default` and `sm` only; no consumer used `lg` | ✅ |
| B5.44 | Trigger py | `py-2` / `py-1.5` | Dropped | ✅ |
| B5.45 | Trigger font | 16 / 14px | 14 / 16px on touch | ➖ |
| B5.46 | Trigger invalid | `outline-destructive` 2px | `border-error` only | ✅ |
| B5.47 | Trigger transition | Outline width and colour, 100ms expo | Background, border, colour, 120ms out | ➖ |
| B5.48 | Trigger icon colour | `muted-foreground` | `text-secondary` | ✅ |
| B5.49 | Outline variant | Card fill, 10% border, `bg-clip-padding`, outline hover | Transparent, `border-dark`, wash hover | ✅ |
| B5.50 | Ghost resting colour | `muted-foreground` | `text-secondary` | ✅ |
| B5.51 | Disabled | 60% | 50% | ➖ |
| B5.52 | Trigger touch hit area | None (already 40px) | `after:` 44px added | ✅ |
| B5.53 | `hideChevronRotation` prop | Present | Present (accepted and ignored, as in the source) | ✅ |
| B5.54 | Item radius | 10px | 10px (`rounded-lg`, measured) | ✅ |
| B5.55 | Item height | 32px, 40px on touch | 32px (`py-1.5`, measured), 40px on touch (`pointer-coarse:py-2.5`) | ✅ |
| B5.56 | Item icon colour | `muted-foreground` | `muted-foreground` (measured) | ✅ |
| B5.57 | Item font over trigger (`side=none`) | 16 / 14px | 14 / 16px on touch | ➖ |
| B5.58 | Item `side=none` lg padding | None | Removed (owner row 21). The `lg` item padding went with the `lg` size | ✅ |
| B5.59 | Item outline | `outline-none` | `outline-none` (measured) | ✅ |
| B5.60 | List radius | 14px | 14px (`rounded-xl`, measured) | ✅ |
| B5.61 | Scroll arrow radius | `rounded-t-xl` / `rounded-b-xl` | `rounded-t-xl` / `rounded-b-xl`, fade from `--popup-surface` | ✅ |
| B5.62 | Group label colour | `muted-foreground` | `muted-foreground` on `--popup-surface` | ✅ |
| B5.63 | Label type | 14/20/500 | 13/18/500 | ➖ |
| B5.64 | Popup text, placeholder, fills, highlight, gradient, icons, z, group label size, separator, file split | — | Same-role or equal-value tokens; 150-line cap | ⚖ |

**Switch** · [ui/switch.tsx](../components/ui/switch.tsx), [ui/switch-variants.ts](../lib/ui/switch-variants.ts)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B5.65 | Unchecked track | 15% translucent `--control-off` | Opaque `border-dark`: a 15% black track measures about 1.4:1 against the page and fails WCAG 1.4.11 (3:1) for the control boundary, same call as B5.2 | ⚖ |
| B5.66 | Track hover | `--control-off-hover` | `text-muted`: the hover step has to stay darker than the forced 3:1 resting track (B5.65) | ⚖ |
| B5.67 | Checked hover | Fill lightness −0.05, darkens in both themes | Fill lightness −0.05 via `switch-fill-hover` (`oklch(from var(--switch-fill-bg) calc(l - 0.05) c h)`), darkens in both themes (measured on a checked switch) | ✅ |
| B5.68 | Thumb shadow | `0 1px 2px oklch(0.18 0 0/0.15)` | `shadow-thumb` token `0 1px 2px oklch(0.18 0 0/0.15)` (measured) | ✅ |
| B5.69 | Easing | `ease-out-cubic` | Out token | ➖ |
| B5.70 | Durations | 80 / 160 / 160 / 80ms; stretch 200 / 160 | 120 / 200 / 200 / 120; stretch 200 / 200 | ➖ |
| B5.71 | Touch hit area | 24px band (already meets 2.5.8) | 24px band (`inset-x-0`, `inset-y` to `target-min`; rule in served CSS) | ✅ |
| B5.72 | Invalid outline | None | Removed (owner row 21). No invalid outline on the switch. Note: a switch in an invalid `Field` now shows no error on the control itself; the `Field.Error` text carries it (WCAG 3.3.1). No switch sits in a validated form today | ✅ |
| B5.73 | Disabled | 60% | 50% | ➖ |
| B5.74 | Exports | `switchVariants`, `SwitchProps` exported | `switchVariants`, `SwitchProps` exported | ✅ |
| B5.75 | Neutral checked fill | Mid-grey `--emphasis` (0.45 / 0.56) | `--colors-text`, near-white in dark | ✅ |
| B5.76 | Unchecked thumb | White in both themes | `background-alt`; near-white override in dark | ✅ |
| B5.77 | Checked thumb (dark mode) | White mark | `text-inverse`, dark in dark mode | ✅ |
| B5.78 | Radius, focus colour, `@property` blocks | — | Equal values; same-role token; identical | ⚖ |

**Checkbox** · [ui/checkbox.tsx](../components/ui/checkbox.tsx)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B5.79 | Neutral fill | Mid-grey `--emphasis` | `--colors-text` | ✅ |
| B5.80 | Off ring | 15% translucent | Opaque `border-dark`: a 15% black ring measures about 1.4:1 and fails WCAG 1.4.11 (3:1) for the control boundary, same call as B5.2 | ⚖ |
| B5.81 | Hover ring | `--control-off-hover` | `text-muted`: the hover step has to stay darker than the forced 3:1 resting ring | ⚖ |
| B5.82 | Radius | 6px | 6px on the box and its fill (`rounded-md`, measured) | ✅ |
| B5.83 | Off middle | White | White in light, transparent in dark (measured) | ✅ |
| B5.84 | Easing | `ease-out-expo` | Out token | ➖ |
| B5.85 | Focus transition | 100ms | 120ms | ➖ |
| B5.86 | Disabled | 60% | 50% | ➖ |
| B5.87 | Invalid | `aria-invalid` only | Removed (owner row 21). Checkbox invalid style keys on `aria-invalid` only | ✅ |
| B5.88 | Mark colour, durations, touch area, ring colours | — | Same-role / equal-value tokens; WCAG 2.5.8 | ⚖ |

**Radio group** · [ui/radio-group.tsx](../components/ui/radio-group.tsx)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B5.89 | Neutral fill | Mid-grey `--emphasis` | `--colors-text` | ✅ |
| B5.90 | Off ring | 15% translucent | Opaque `border-dark`: a 15% black ring measures about 1.4:1 and fails WCAG 1.4.11 (3:1) for the control boundary, same call as B5.2 | ⚖ |
| B5.91 | Hover ring | `--control-off-hover` | `text-muted`: the hover step has to stay darker than the forced 3:1 resting ring | ⚖ |
| B5.92 | Off middle | White | White in light, transparent in dark (measured) | ✅ |
| B5.93 | Indicator fade | 150ms | 120ms | ➖ |
| B5.94 | Dot scale | 250ms | 200ms | ➖ |
| B5.95 | Focus transition | 100ms | 120ms | ➖ |
| B5.96 | Easing | `ease-out-expo` | Out token | ➖ |
| B5.97 | Disabled | `disabled:` 60%, not-allowed cursor | `data-disabled:` 60%, not-allowed cursor. Selector forced by Base UI: the radio root renders a `span` (measured), so the source `disabled:` never matches; the 60% value is ported | ⚖ |
| B5.98 | Invalid | `aria-invalid` only | Removed (owner row 21). Radio invalid style keys on `aria-invalid` only | ✅ |
| B5.99 | Root reduced motion | None | `motion-reduce:transition-none` added | ✅ |
| B5.100 | Indicator slot | None | Removed (owner row 21). No indicator `data-slot` (measured none) | ✅ |
| B5.101 | Dot colour, touch area, ring colours | — | Same-role token; WCAG 2.5.8 | ⚖ |

**Segmented control** · [ui/segmented-control.tsx](../components/ui/segmented-control.tsx), [ui/segmented-control.ts](../lib/ui/segmented-control.ts)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B5.102 | Indicator mechanism | One span placed by ResizeObserver, CSS translate/width 200ms `cubic-bezier(.25,.46,.45,.94)`, fades in on ready | Ported: one indicator span placed by ResizeObserver + MutationObserver (`use-segmented-indicator`), CSS translate/width on `durations-normal` + `out` curve (row 19), fades in on `data-ready` (measured: indicator 0px off the checked item on all four edges, before and after a click) | ✅ |
| B5.103 | Indicator fill | `bg-background`, `dark:bg-secondary` | `bg-background`, `dark:bg-secondary` (measured light `background`, dark `background-muted`) | ✅ |
| B5.104 | Indicator border | Transparent, `dark:border-border/10` | `border-transparent`, `dark:border-border/10` | ✅ |
| B5.105 | Indicator shadow | `shadow-xs` | `shadow-xs` (measured `0 1px 2px rgb(0 0 0 / 0.05)`) | ✅ |
| B5.106 | Indicator radius | `rounded-md` | 4px | ➖ |
| B5.107 | Root radius | 12px | 12px `rounded-cubby-lg` (measured 12px) | ✅ |
| B5.108 | Root border | Transparent | `border-transparent` (measured transparent) | ✅ |
| B5.109 | Root inset shadow | `inset 0 1px 4px` 5% (dark 14%) | `shadow-segmented-inset` token: light `inset 0 1px 4px` 5%, dark 14% (both measured) | ✅ |
| B5.110 | Root dark fill | `dark:bg-card` | `dark:bg-card` (measured) | ✅ |
| B5.111 | Root padding | `p-1` | `p-0.5` | ➖ |
| B5.112 | Root height | `min-h-8/9/10` | `min-h-8/9/10`, touch override removed (measured 36px default) | ✅ |
| B5.113 | Alignment | `items-center`, item min heights 22/26/30px | `items-center`, item `min-h-5.5/6.5/7.5` (measured 26px default item) | ✅ |
| B5.114 | Root text colour | `muted-foreground` | `text-muted-foreground` | ✅ |
| B5.115 | Item font | 14/20, 400 until checked | `text-base` 14/20 + `font-normal`, `data-checked:font-medium` (measured 400 unchecked, 500 checked) | ✅ |
| B5.116 | Item unchecked colour | `foreground`; dark `secondary-foreground/66` | `text-foreground`, `dark:text-secondary-foreground/66` (measured both) | ✅ |
| B5.117 | Item focus | `ring-2 ring-ring ring-offset-1` | `outline-none` + `focus-visible:ring-2 ring-ring ring-offset-1` (measured on keyboard focus: 1px offset + 2px focus ring, no outline) | ✅ |
| B5.118 | Item transition | Colour only, custom curve, 200ms | `transition-colors`, out curve, 200ms | ➖ |
| B5.119 | Root transition | 100ms ease-out | 120ms out | ➖ |
| B5.120 | Root reduced motion | `motion-reduce:transition-none` | Removed | ✅ |
| B5.121 | Invalid shake | Keyframes + `data-invalid-shake` | Ported: keyframes in `globals.css` (curve = `out` token, duration `durations-normal`, row 19), `data-invalid-shake="owner"`, reduced-motion off (measured `invalid-shake-replay` plays on `.is-shaking` + invalid) | ✅ |
| B5.122 | Focus-within invalid | Present | `focus-within:` invalid border and outline (measured error border + 2px / 2px `error/50` outline while focused) | ✅ |
| B5.123 | Item additions | None | Removed `rounded-sm`, `select-none`, item `data-size`, svg rules; `[&_svg]:size-4` as source (measured radius 0, `user-select: auto`) | ✅ |
| B5.124 | Disabled, invalid outline, type exports | — | Equal-value tokens; domain-types-in-lib | ⚖ |

### B6. interior status tag and segment meter, shadcn tooltip and separator, panelui command, ndeko popover, dgit account menu

Behaviour breaks, fix first: B6.53 (unverified, see row), B6.83 (theme chips overflow their box), B6.86 (chips have no focus ring).

**Status tag** · [ui/status-tag.tsx](../components/ui/status-tag.tsx), [ui/status-tag-mark.tsx](../components/ui/status-tag-mark.tsx), [ui/status-tag-label.tsx](../components/ui/status-tag-label.tsx), [ui/status-tag.ts](../lib/ui/status-tag.ts)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B6.1 | Tint translucency | Alpha tints 7–18%, surface shows through | Alpha tints: light 13/11/15/12/7%, dark 16/18/16/16/10% (measured) | ✅ |
| B6.2 | Font | 12.5px / 500, inherited line height | 13px / 500 / 18px | ➖ |
| B6.3 | Tone prop keys | blue, violet, teal, amber, green, red | primary, info, highlight, warning, success, error. Key names only; values match (A16 struck: names don't matter) | ➖ |
| B6.4 | Swap spring | stiffness 460, damping 34, mass 0.6 | visualDuration 0.32, bounce 0 | ➖ |
| B6.5 | Pop | 0.34s (0.23,1,0.32,1) | 0.32s (0.22,1,0.36,1) | ➖ |
| B6.6 | Draw (check / cross) | 0.26s (0.23,1,0.32,1) | 0.2s out | ➖ |
| B6.7 | Leave | 0.12s (0.4,0,1,1) | 0.12s (0.32,0,0.67,0) | ➖ |
| B6.8 | Busy spinner speed | 0.8s | 1s default. Timing only (owner row 19) | ➖ |
| B6.9 | Colour transition | 200ms default ease | 200ms out; 120ms reduced | ➖ |
| B6.10 | Sheen motion | transform x −120% → 320% | transform x −120% → 320% from `left-0` (measured: translateX moving, left 0) | ✅ |
| B6.11 | Sheen gradient | `linear-gradient(100deg,…)` sRGB | `linear-gradient(100deg,transparent,currentColor,transparent)`, no oklab (measured) | ✅ |
| B6.12 | Mark offset / sizer | `-ml-0.5`, `left-0` | `-ml-0.5`, `left-0` (measured −2px / 0px) | ✅ |
| B6.13 | Width measure | Immediate in layout effect, then ResizeObserver | Code now measures at once, then observes, as the source does. Unproven: the observer also fires before paint, so headless can't tell the two apart | ❌ |
| B6.14 | Extras | None | None (measured: no `data-slot` or `data-kind`) | ✅ |
| B6.15 | Tone hues (each maps to the owner palette hue), idle dot, structure | — | Same hue and role; equal px; 150-line cap and domain types | ⚖ |

**Segment meter** · [ui/segment-meter.tsx](../components/ui/segment-meter.tsx), [ui/segment-meter-marks.tsx](../components/ui/segment-meter-marks.tsx), [ui/segment-meter-figure.tsx](../components/ui/segment-meter-figure.tsx), [ui/segment-meter.ts](../lib/ui/segment-meter.ts)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B6.16 | Fill vs ink weight | Fill brighter than ink | Fill tokens `success-fill`, `warning-fill`, `error-fill` hold the source L and C on the palette hue (measured light: fill rgb(20,180,85), ink rgb(19,119,56)) | ✅ |
| B6.17 | Label font | 12.5px / 500 | 13px / 500 / 18px | ➖ |
| B6.18 | Value font | 12.5px tabular, 400 | 13px `tabular-nums` only (measured) | ✅ |
| B6.19 | Marks font | 10.5px | 11px | ➖ |
| B6.20 | Inactive mark | `neutral-400` (≈L0.71), opacity 70 | `text-muted` at full opacity. WCAG 1.4.3: source neutral-400 at 70% is 1.75:1 light, 2.57:1 dark; ours is 5.99 / 7.16 (computed; measured opacity 1) | ⚖ |
| B6.21 | Fill transition curve | Overshoot `cubic-bezier(0.34,1.56,0.64,1)` | Curve token `--timing-functions-back-out` = cubic-bezier(0.34,1.56,0.64,1) (measured) | ✅ |
| B6.22 | Marks transition | Opacity 300ms | 200ms out | ➖ |
| B6.23 | Value colour transition | 200ms default ease | 200ms out | ➖ |
| B6.24 | Count-up spring | stiffness 150, damping 24, mass 1 | visualDuration 0.32, bounce 0 | ➖ |
| B6.25 | Mount | `setMounted` in effect | requestAnimationFrame kept. Lint `react-hooks/set-state-in-effect` rejects the source's setMounted in an effect (tried) | ⚖ |
| B6.26 | `from` tracking | Ref updated in effect | State derived in render (same output). Lint `react-hooks/refs` rejects reading the ref in render (tried) | ⚖ |
| B6.27 | Mark position | `left: %`, `-translate-x-1/2` | `left: %` + `-translate-x-1/2` (measured left 70% / 90%, translate −50%) | ✅ |
| B6.28 | Extras | None | None (measured: no `data-slot`) | ✅ |
| B6.29 | Fill and ink hues, track, label colours, sizes, structure | — | Same role; equal px; 150-line cap | ⚖ |

**Tooltip** · [ui/tooltip.tsx](../components/ui/tooltip.tsx)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B6.30 | Enter / exit | Fade, zoom 95, slide from the side; `delayed-open` states | Fade, scale 0.95, 8px slide from the side, with no reduced-motion override, as in the source (owner row 21). Measured top side: start translate 0 8px, scale 0.95, opacity 0, under reduced motion too; transition opacity, scale, translate. `delayed-open` is a Radix state Base UI never sets, so the source renders nothing from it | ✅ |
| B6.31 | z-index | 50 | 50: `--z-indices-tooltip` (measured popup and positioner 50) | ✅ |
| B6.32 | Text colour | `text-background` (L0.97) | `text-background` (measured: equals the background token) | ✅ |
| B6.33 | Logical props | `pr-1.5`; arrow `-left-1` / `-right-1` | `pr-1.5`; arrow `-left-1` / `-right-1` | ✅ |
| B6.34 | `className` type | Base UI (accepts a function) | Base UI Popup props (accepts a function); type-check clean | ✅ |
| B6.35 | Renames | `foreground`, `text-xs`, 2px radius | `text`, `text-caption`, `rounded-xs` (identical) | ⚖ |

**Separator** · [ui/separator.tsx](../components/ui/separator.tsx): identical to the original. No rows.

**Command palette** · [ui/command.tsx](../components/ui/command.tsx) and parts, [ui/command.ts](../lib/ui/command.ts), [ui/command-layouts.ts](../lib/ui/command-layouts.ts)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B6.36 | Dialog radius | 16px; spotlight 22px | 16px; spotlight 22px (measured both via `data-variant`) | ✅ |
| B6.37 | Spotlight root radius | 22px | 22px, `--radii-spotlight` (measured) | ✅ |
| B6.38 | Dialog shadow | `shadow-2xl shadow-black/25` | `0 25px 50px -12px` black 25% (measured) | ✅ |
| B6.39 | Viewport offset | `pt-[12vh]` | 12vh via `--sizes-command-offset`; lint bans the arbitrary spacing (measured 108px at 900px) | ✅ |
| B6.40 | Overlay durations | 150ms in / out | 200 / 140ms | ➖ |
| B6.41 | Easing | Popup (0.23,1,0.32,1); backdrop ease-out | Out token | ➖ |
| B6.42 | Spotlight text | 15px | 14px | ➖ |
| B6.43 | Spotlight input action hover | `bg-accent/70` | `hover:bg-wash-hover/70` (measured rule: 70% mix) | ✅ |
| B6.44 | Disabled | 45% | 50% | ➖ |
| B6.45 | Badge type | 11px / 500 | 11px / 500, normal tracking (measured) | ✅ |
| B6.46 | Badge tint | `bg-info/12` translucent | `bg-info/12` (measured alpha 0.12) | ✅ |
| B6.47 | Key cap type | 11px / 500 | 11px / 500, normal tracking (measured) | ✅ |
| B6.48 | Spotlight key / icon radius | 6.4px | 6px | ➖ |
| B6.49 | Compact group label | 11px | 11px, +0.06em | ➖ |
| B6.50 | Footer pill shadow | `shadow-lg shadow-black/20` | `0 10px 15px -3px`, `0 4px 6px -4px` black 20% (measured) | ✅ |
| B6.51 | Inline root | 16px, `shadow-xs` | 16px, `shadow-xs` 0 1px 2px black 5% (measured) | ✅ |
| B6.52 | Standalone panel | `shadow-xl shadow-black/10`, 16px | 16px, `0 20px 25px -5px`, `0 8px 10px -6px` black 10% (measured) | ✅ |
| B6.53 | Split preview | Map store rendered in the pane | Portal from the item; it is a sibling of `Autocomplete.Item`, so the reported click-selects-item does not apply as described. Unverified: needs a split-layout demo to test what a pane click does| ❌ |
| B6.54 | Press transitions | 150ms default ease | 120ms out | ➖ |
| B6.55 | Footer action transition | background, scale | background-color, scale (measured) | ✅ |
| B6.56 | Search glyph | Inline SVG, stroke 2 | Hugeicons Search01 at stroke 2 (measured). Glyph shape stays Hugeicons: icon-set rule | ⚖ |
| B6.57 | Spinner size | 14px | 16px | ➖ |
| B6.58 | Backdrop, highlight, badge hue, key font, spinner source, renames, structure, variant engine | — | Same role; owner picks; equal values; lint caps | ⚖ |

**Popover** · [ui/popover.tsx](../components/ui/popover.tsx), `popup-surface` / `popup-motion` in [styles/globals.css](../styles/globals.css)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B6.59 | Radius | 14px | 14px (measured) | ✅ |
| B6.60 | Shadow | `0 4px 8px -2px 6%, 0 12px 32px -4px 10%` (dark 50%) | `--shadows-popover`: light 6% / 10% layers, dark one 50% layer (measured both) | ✅ |
| B6.61 | Edge | Hairline box-shadow ring, 0.5px on 2× | Hairline ring `--sizes-hairline` (1px, 0.5px at 2dppx), no border (measured border 0, ring 1px at dpr 1) | ✅ |
| B6.62 | Durations | 150 / 100ms | 200 / 140ms | ➖ |
| B6.63 | Easing | (0.23,1,0.32,1) | (0.22,1,0.36,1) | ➖ |
| B6.64 | Reduced motion | Fade only, no scale | Fade only: `motion-reduce:` holds scale at 1 on enter and exit | ✅ |
| B6.65 | Glide | 250ms | 200ms | ➖ |
| B6.66 | z-index | 50 | 50: `--z-indices-popover-panel` (measured) | ✅ |
| B6.67 | Title | 14px / 500 | 13px / 500 | ➖ |
| B6.68 | Description colour | `muted-foreground` | `muted-foreground` (measured: equals text-muted) | ✅ |
| B6.69 | Content size, surface colours, structure | — | Equal px; same role; no comments | ⚖ |

**Account menu** · [layout/account-menu.tsx](../components/layout/account-menu.tsx), [layout/theme-chips.tsx](../components/layout/theme-chips.tsx), [ui/dropdown-menu.tsx](../components/ui/dropdown-menu.tsx), [ui/dropdown-menu-radio-chip.tsx](../components/ui/dropdown-menu-radio-chip.tsx), [ui/menu.ts](../lib/ui/menu.ts)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B6.70 | Row icon placement | Icon at the end, `gray-900` | Icon after the label in a 16px end slot, `text-secondary` (gray-900 role) (measured: label span then icon span; icon secondary colour) | ✅ |
| B6.71 | Row metrics | 36px, `gap-3`, 6px, 14/20, pointer | 36px, `gap-3`, 6px, 14/20 400, pointer (measured 36px / 12px / 6px / 14px/20px 400 / pointer) | ✅ |
| B6.72 | Items | `items` prop (icon, href, external, onSelect) | `items` prop (label, icon, href, external, onSelect); Settings passed in by `DashboardAccountMenu` (measured rows: Settings, Log out) | ✅ |
| B6.73 | Panel radius | 12px | 10px | ➖ |
| B6.74 | Panel shadow and edge | `--dgit-shadow-menu`: light `0 0 0 1px` black 8% + `0 1px 1px` 2% + `0 8px 16px -4px` 4% + `0 24px 32px -8px` 6% + `0 0 0 1px` page colour; dark `0 0 0 1px` white 14% + 32% + 40% | `--shadows-menu` per theme with the source's exact layers: the ring on `--colors-text` at 8% (light) and 14% (dark), the outer ring on `--colors-background` (the page). It had carried the dark-theme 32% / 40% drop and a 1px `border` ring in light too. Measured at 2x against the live dgit menu, both themes (owner rows 76–77) | ✅ |
| B6.75 | Panel padding and width | `p-1.5`, 220px min | `p-1.5`, `min-w-55` 220px (measured 6px / 220px) | ✅ |
| B6.76 | Panel motion | Scale 0.96, no exit animation | Scale 0.96 + fade in on `durations-fast` (120ms, as source) from the aligned corner; no exit animation (measured: enter starts 0.96/0, origin top-right; on close opacity stays 1 until removed next frame) | ✅ |
| B6.77 | Header type and padding | `py-2`; name 14/20/500; email 13/18 | `py-1.5`; 13/18; 13/20 | ➖ |
| B6.78 | Email | Optional, hidden when empty or equal to name | `email` optional, hidden when empty or equal to name | ✅ |
| B6.79 | Separator spacing | `-mx-1.5 my-1.5` | `-mx-1 my-1` | ➖ |
| B6.80 | Sign-out copy | "Log out" | "Log out" (`SIGN_OUT_LABEL`), overridable through `labels.signOut` (measured) | ✅ |
| B6.81 | Icon stroke | 2 | 1.8 | ➖ |
| B6.82 | Theme label | 14px | 13px | ➖ |
| B6.83 | Theme switch outline | 1px shadow ring | Border inside `h-6`: 24px chips overflow a 22px box | ✅ |
| B6.84 | Chip idle colour | `gray-600`, hover `gray-900` | `muted-foreground` (gray-600 role), hover `text-secondary` (gray-900 role) (measured idle muted) | ✅ |
| B6.85 | Chip checked | 1px ring `gray-alpha-400` (black 8%, white 14% dark) | `ring-1 ring-foreground/8`, `dark:ring-foreground/14` on checked (was `ring-border`); keyboard focus keeps the 2px focus ring in both themes (`dark:data-checked:focus-visible:ring-focus` lands after the dark ring in the compiled CSS). Measured 8% / 14% | ✅ |
| B6.86 | Chip focus | 2px focus ring | `focus-visible:ring-2 ring-focus` (proof: keyboard focus shows a 2px focus-colour ring)| ✅ |
| B6.87 | Chip cursor and transition | Pointer cursor, no colour fade | `cursor-pointer`, colour fade removed (measured pointer, 0s) | ✅ |
| B6.88 | Trigger focus | 2px background gap + 2px near-black ring | `outline-none` + `0 0 0 2px background, 0 0 0 4px focus` (measured on keyboard focus; focus colour per same-role rule) | ✅ |
| B6.89 | Trigger transition | 150ms | 120ms | ➖ |
| B6.90 | Trigger touch size | 32px (meets 2.5.8) | 32px everywhere, touch override removed (measured 32px; no `pointer-coarse` class) | ✅ |
| B6.91 | Trigger image | `image` prop | `image` prop restored (`next/image`, `unoptimized`, cover). Checked by reading and type-check: no kit specimen passes an image | ✅ |
| B6.92 | Props | side, align, trigger, labels, onSignOut | Props: `side` (below / above), `align`, `trigger`, `labels`, `onSignOut`; logout lifted into `DashboardAccountMenu`. `trigger` is a Base UI render element rather than a render function (owner row 12: Base UI menu mechanics) | ✅ |
| B6.93 | Panel label | `aria-label="Account"` | `aria-label="Account"` on the panel (measured) | ✅ |
| B6.94 | Panel z-index | 70 | `--z-indices-menu` 70 (measured 70) | ✅ |
| B6.95 | Base UI menu mechanics, icons, theme store, colours, structure | — | Owner row 12; reuse; same role; one component per file | ⚖ |
| B6.96 | Theme switch outline colour | `0 0 0 1px gray-alpha-300` (black 10%, white 13% dark) | `ring-1 ring-foreground/10`, `dark:ring-foreground/13` (was `ring-border`). Measured 10% / 13% | ✅ |
| B6.97 | Separator | `border-t border-gray-200` (#ebebeb on #fff; #1f1f1f on #0a0a0a dark) | `bg-foreground/8` in both themes: gray-200 is an opaque step, and on dgit's popover it equals the foreground at 7.8% (light) and 8.6% (dark), so 8% on the alias carries it on the project's surfaces (was `bg-border`). Shared with the P09 user menus, which use this primitive | ✅ |
| B6.98 | Trigger halo | Hover and open `0 0 0 4px gray-alpha-200` (black 8%, white 9% dark) | `--colors-account-halo`: `--colors-text` at 8% light, 9% dark (was `wash-active`, 9% / 7%). Measured 8% / 9% | ✅ |
| B6.99 | Command edges | PanelUI bare `border` and `bg-border`: its `--border` is black 8% light, white 6% dark (measured live) | [ui/edges.ts](../lib/ui/edges.ts) `COSS_ALPHA_EDGE` on the popup, input row, footer, pane, key caps, separators, footer divider, spotlight pill and button, inline root and icon tile (was `border-border`, about 20% black in light). Spotlight key keeps its own `border-foreground/15` in both themes, as the source's class overrides the base edge. Measured 8% / 6% | ✅ |

### B7. Checkout parts: hyperblur transaction-list, download-qr-handoff, stepper; litt callout; bollard split-allocator, qr-share

S4 (hyperblur pay-method-picker + onchain-ui asset-row) was replaced by the owner mid-port (paceui Bill Checkout methods list, later run); its started files are not part of B7. No headless run was allowed in this session, so every value row that needs a computed-style proof stays ❌ "proof pending".

**Payment progress** · [features/transaction-list.tsx](../components/features/transaction-list.tsx), [features/transaction-row.tsx](../components/features/transaction-row.tsx), [ui/transaction-list.ts](../lib/ui/transaction-list.ts), [pay/progress.ts](../lib/pay/progress.ts), [sections/payment-progress.tsx](../components/sections/payment-progress.tsx)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B7.1 | Colours | Dark hex palette, `#2f7bff` accent, `#3ecf8e` income, `#f5a524` pending | Same-role tokens: surface via `surface` prop (`background-alt`), text roles, accent via `accent` prop (`primary`) open wash 11%, `success` income ink, pending chip `warning` ink on `warning-fill` 14% / 30% edge | ⚖ |
| B7.2 | `surface` and `accent` props | Accept any colour string | Restored, typed to token role names: `surface?: SurfaceRole` (default `background-alt`) and `accent?: AccentRole` (default `primary`), applied as `--trx-bg` / `--trx-accent` from `var(--colors-<role>)` (owner row 49; the earlier "brief, TOK-B4" reason was not a hard rule) | ✅ |
| B7.3 | Merchant tile colour | Hue hashed from the merchant name (hsl 38% 17% / 26% / 75% 78%) | Restored: the same hash picks one of eight identity hues (`identityTile`, [ui/identity.ts](../lib/ui/identity.ts)); tokens `--colors-identity-1…8` with `-light` (tile) and `-edge` (border), OKLCH ladders in both themes, ink on tile 6.0–6.5:1 light, 8.8–9.1:1 dark (TOK-B18, by calculation). Identity is a recorded hue job in the brief (TOK-B4 allows object identity). Owner row 49 | ❌ proof pending |
| B7.4 | Data | Flat list grouped in the component; numeric amounts summed for the day net | Groups built in `lib/pay/progress.ts` (money is bigint, so amounts are formatted strings). Per-payment amount, account and the day net now come from mock data (`CHECKOUT_SAMPLE_PAYMENT_DETAILS`, [data/checkout.ts](../lib/data/checkout.ts)) through the server loader `loadPaymentDetails` ([pay/server.ts](../lib/pay/server.ts)) until the status DTO carries them; `PaymentProgress` takes `details`. Landed payments show `+amount` in the income colour and count toward the net; pending and failed show the plain amount (owner row 49) | ✅ |
| B7.5 | Type | 13 / 11 / 12 / 10px | `text-sm` 13, `text-micro` 11 (600, role weight), `text-caption` 12, `text-micro` for 10px | ➖ |
| B7.6 | Entrance | 0.36s, 40ms stagger, (.2,.8,.2,1) | `--durations-slow` 320ms, `--durations-stagger` 40ms, out curve | ➖ |
| B7.7 | Drawer and detail motion | 0.3s rows, 0.25s detail, 50ms delay | slow 320ms, normal 200ms, 40ms delay | ➖ |
| B7.8 | Copy button | 26px native button, own `#171717` surface, `#2a2a2a` edge, hover lighter, copied green text + border, 12px SVG icons, 1.6s feedback | Restored native button (`TRX_COPY`): own surface `background-muted`, `border`, hover `border-dark` + `--colors-trx-copy-hover` (character token), copied `text-success` + `success-fill/40` border, 12px Hugeicons Copy01 / Tick02 (icon lint); height adapts to the shared control height `control-sm` 32px; radius `rounded-md` 6px (within 2px of 8px); feedback `COPY_FEEDBACK_MS` (the project's copy-feedback duration role; timing, owner row 19) | ❌ proof pending |
| B7.9 | Detail radius | 9px | 10px (`rounded-lg`, within 2px) | ➖ |
| B7.10 | Spacing, tile, container query, sticky day header | 7/10px padding, 32px tile, hidden under 300px | Same px on the 4px scale (`py-1.75`, `px-2.5`), `@max-[300px]` | ❌ proof pending |
| B7.10b | Empty list | None (always renders the list) | Spec addition kept by the owner (row 50): `PROGRESS_COPY.noPayments` "No payments yet…" line when there are no payments | ⏸ |

**Wallet hand-off** · [sections/wallet-handoff.tsx](../components/sections/wallet-handoff.tsx) and its `-copy`, `-form`, `-visual`, `-qr` parts, [ui/wallet-handoff.ts](../lib/ui/wallet-handoff.ts)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B7.11 | QR | Decorative pseudo-random pattern, regenerated per refresh period | Real QR of the checkout URL via `qrcode.react` (level Q so the centre logo never breaks the scan); refresh period 0 in the checkout (`HANDOFF_REFRESH_SECONDS`), so no "Code refreshes in" timer. A content and behaviour call (owner row 46), not forced by a hard rule | ⏸ |
| B7.12 | Logo in the QR | Product "S" glyph on accent→indigo gradient | AnyPay mark (glyph, mono) on the accent→accent-ink gradient (`--gradients-handoff-logo`). A brand content call (owner rows 46, 49), not forced by a hard rule | ⏸ |
| B7.13 | Colours and gradients | Dark-only hex, `accent` prop (violet default), sky glow | Accent-dependent tokens (`--shadows-handoff-card/-focus/-scan`, `--gradients-handoff-panel/-logo/-slide/-scan`) now live in a `[data-handoff]` block reading `--handoff-accent`, `--handoff-accent-ink`, `--handoff-accent-light`, so the restored `accent` prop drives them; sky glow → `accent` | ⚖ |
| B7.14 | Panel and card radius | 28px panel, 26px card, 24px phone screen | Card role `rounded-card` 24px (shared role adapts) | ⚖ |
| B7.15 | QR and logo radius | 18px, 13px | 16px, 14px (within 2px) | ➖ |
| B7.16 | Shadows, float, scan line | Source values | Tokens holding exact values: `--shadows-handoff-card/-panel/-focus/-scan/-phone`, `--durations-handoff-float` 7s, `--durations-handoff-scan` 2.6s, `--timing-functions-handoff-scan` | ❌ proof pending |
| B7.17 | Title type | `clamp(28px, 4cqi, 44px)` / 650 | `text-h1` 28→40px / 600 (type role adapts) | ⚖ |
| B7.18 | Subtitle and steps type | 15px / 14px | `text-lg` 16 / `text-base` 14 | ➖ |
| B7.19 | Send button | 40px pill, 18px padding, 13.5px / 650, near-white fill, hover brighter, `active:scale(.97)` | Restored native button (`HANDOFF_SEND`): 40px pill, `px-4.5`, `text-label` 13px / 600 (within range), fill `primary` with `text-inverse`, hover `primary-dark` (the brief's hover fill), `active:scale-97`, focus outline in the hand-off accent; full width under 480px as source (owner row 49; the earlier taut swap cited no hard rule) | ❌ proof pending |
| B7.19b | `accent` prop | `accent?: string`, default violet | Restored, typed `accent?: AccentRole` (default `primary`), set as inline `--handoff-accent*` vars on the section (`handoffVars`) | ✅ |
| B7.20 | Store links | 34px tall | 34px, 44px on coarse pointers (PRI-B11) | ⚖ |
| B7.21 | Icons | Inline SVG phone and download | Hugeicons SmartPhone01, Download04 | ⚖ |
| B7.22 | Copy | Slate product copy, "Get it for X" | AnyPay copy in `HANDOFF_COPY`; store labels from `WALLET_COPY.get` | ⚖ |
| B7.23 | Timer bar | `width 1s linear` | `--durations-tick` 1s linear, off under reduced motion | ❌ proof pending |
| B7.24 | Fresh fade | 0.6s ease | `--durations-slower` 480ms | ➖ |

**Safety callout** · [features/callout.tsx](../components/features/callout.tsx), [ui/callout.ts](../lib/ui/callout.ts), [sections/safety-detail.tsx](../components/sections/safety-detail.tsx)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B7.25 | Dependencies | litt base, litt button, litt icons | Project tokens, taut Button (`icon-sm` ghost), Hugeicons (owner row 38; the button swap is the owner's call, the icons are the icon lint) | ⏸ |
| B7.26 | Radius | 8px (`--litt-radius-surface`) | Card role 24px (`rounded-card`; shared role adapts) | ⚖ |
| B7.27 | Surface | `surface-1`, 1px `line` inset, top highlight | `background-alt` + `--shadows-callout` (`border-light` inset, highlight 0.9 light / 0.06 dark) | ❌ proof pending |
| B7.28 | Type | body 14/22, small 13/20 | `text-base` 14/20, `text-sm` 13/20 (within 2px) | ➖ |
| B7.28b | Dismiss label | `aria-label` on the close button | Was on the `role="note"` wrapper by mistake; `Callout` gained `dismissLabel` (default `CALLOUT_DISMISS`) and `SafetyDetail` passes "Back to tokens" to the button (owner row 49) | ✅ |
| B7.29 | Tone colours | litt fg-subtle, success, warning, danger | `text-secondary`, `success`, `warning`, `error` | ⚖ |
| B7.30 | Close button | litt sm ghost, 44px on coarse | taut `icon-sm` ghost (36px), `size-touch-min` on coarse | ⚖ |

**Dust plan** · [features/split-allocator.tsx](../components/features/split-allocator.tsx), `-row`, `-status`, [features/blast-radius-chip.tsx](../components/features/blast-radius-chip.tsx), [ui/split-allocator.ts](../lib/ui/split-allocator.ts), [pay/split.ts](../lib/pay/split.ts), [sections/dust-plan.tsx](../components/sections/dust-plan.tsx)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B7.31 | Editing | Full editor (inputs, give-rest, split evenly, scale down) | Read-only in the checkout: `SplitAllocator` gained `readOnly`; `DustPlan` sets it, so inputs are read-only and "Split evenly" (header and zero row), give/take and "Scale down to fit" are not rendered; `SplitAllocatorStatus` receives `readOnly` (owner row 46) | ⏸ |
| B7.32 | Colours | amber/red/emerald-500 fills and borders, -700/-950 inks, `bg-accent` hover, `dark:bg-input/30` field | Fills and borders → `warning-fill` / `error-fill` / `success-fill` at the source alphas; inks → `warning` / `error` / `success`; hover `wash-hover`; field dark fill restored as `dark:bg-border-dark/30` (shadcn `input` = `border-dark`, brief) | ⚖ |
| B7.33 | Focus ring | 3px `ring/50` | 3px `focus/50` on every button and the field (source opacity; `ring` → `focus`). The earlier full-strength ring cited PRI-B4, which is not a lint, Base UI or WCAG rule | ❌ proof pending |
| B7.34 | Buttons | Native buttons: even 32px `rounded-md px-3 text-sm` ghost; give/take 28px dashed; fixes 28px `fieldFixClass` | Restored native buttons (`SPLIT_EVEN` at `control-sm` 32px, `SPLIT_GIVE`, `FIX_BUTTON` / `FIX_BUTTON_ERROR`), `rounded-md`, `transition-colors` at `--durations-fast`, no Ripple, no pill; the added `motion-reduce:transition-none` removed (source has none) (owner row 49) | ❌ proof pending |
| B7.35 | Type | 14 / 12 / 11px; input 16px under md, 14px from md | `text-base` 14, `text-caption` 12, `text-micro` 11 (500, normal case); input restored to `text-lg` 16px under md, `md:text-base` 14px (iOS no-zoom) | ❌ proof pending |
| B7.35b | Defaults and copy | `label` "Split", `locale` "en-IN", eight copy templates in source wording | Restored as `SPLIT_DEFAULTS` (source wording: "{amount} left to assign", "All {total} assigned", "{labels} would get nothing." …); `labels` is optional and merges over them. `DustPlan` passes only its label "Dust plan" and locale `en-US` (owner row 49) | ✅ |
| B7.36 | Icons | lucide Check, TriangleAlert, CircleAlert | Hugeicons Tick02, Alert02, AlertDiamond | ⚖ |
| B7.37 | field-hazard-status dependency | Whole package (status card, notice, meter, board, diff) | Only the parts these two components use: `BlastRadiusChip`, `ConsequenceSentence`, `mapFieldState`, fix-button classes. A scope call (unused parts of a dependency), not forced by a hard rule | ⏸ |

**Approve and send** · [features/stepper.tsx](../components/features/stepper.tsx), [features/stepper-head.tsx](../components/features/stepper-head.tsx), [ui/stepper.ts](../lib/ui/stepper.ts), [sections/approve-and-send.tsx](../components/sections/approve-and-send.tsx)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B7.38 | Back / Next | Native wizard buttons (`hb-stp-btn`: 6px 14px, 8px radius, 25% white edge, primary fill on Next) that move the step | Restored as native buttons (`STEPPER_BUTTON`, `rounded-md` within 2px, primary `bg-primary` / hover `primary-dark`) with source labels Back / Next / Finish as `STEPPER_COPY` defaults (`labels` optional). Not rendered in the checkout: `ApproveAndSend` sets `controls={false}` and `allowClickNavigation={false}` (owner row 46) | ⏸ |
| B7.39 | Colours | `#2f7bff`, white alphas, `#121212` | `primary`, text alphas, `background-alt` | ⚖ |
| B7.40 | Todo dot and title text | white 55% and 50% | `text-muted` (WCAG 1.4.3: 50% white fails 4.5:1) | ⚖ |
| B7.41 | Current ring | `0 0 0 4px` accent 22% | `--shadows-stepper-current` (exact) | ❌ proof pending |
| B7.42 | Motion | Fill .45s, dots .3s, panel .35s, (.2,.9,.2,1) | slower 480ms, slow 320ms, slow 320ms, out curve | ➖ |
| B7.43 | Check icon | Inline SVG, stroke 3.5 | Hugeicons Tick02 at stroke 3.5 | ⚖ |
| B7.44 | Controlled step | Internal state only; `go()` sets direction | `Stepper` gained `step` (followed during render, setting `dir`, so the fill transition, dot transitions and panel slide play) and `finished` (all checks, fill 1); `ApproveAndSend` passes `step={sendStepIndex(…)}` and `finished` at the paid stage, no `key` remount (owner row 49; the earlier remount was not a hard rule) | ✅ |

**Share QR** · [features/qr-share.tsx](../components/features/qr-share.tsx), `-readback`, `-issues`, [qr/](../lib/qr/encode.ts), [ui/qr-share.ts](../lib/ui/qr-share.ts), [sections/share-and-blink.tsx](../components/sections/share-and-blink.tsx)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B7.45 | Encoder | One 312-line file | Split into `lib/qr/tables.ts`, `patterns.ts`, `encode.ts`, `check.ts` (150-line lint cap); logic unchanged, round-trip test added | ⚖ |
| B7.46 | QR colour | `fill="#000"` on white | `currentColor` on `--colors-qr-ink` / `--colors-qr-paper` (no literal colour in views) | ⚖ |
| B7.47 | Change fade | 250ms ease-out, `matchMedia` check | 200ms out curve, `usePrefersReducedMotion` (hydration-safe) | ➖ |
| B7.48 | Colours | amber/red-500 fills and borders, -700/-900 inks, emerald ink | `warning-fill` / `error-fill` fills and borders at source alphas; `warning` / `error` / `success` inks | ⚖ |
| B7.49 | Icons and fix buttons | lucide; native 24px `rounded-md border px-2` buttons, `transition-colors`, 3px `ring/50`; readback mark `rounded-sm` | Hugeicons (icon lint); fix buttons restored native (`QR_SHARE_FIX`, 24px, `rounded-md`, `focus/50` 3px ring); readback mark restored to `rounded-sm` 4px with `error-fill/20` (owner row 49) | ❌ proof pending |
| B7.50 | One-tap fixes in checkout | Change the URL | `ShareAndBlink` encodes `links.solanaPayUrl` (the Solana Pay request a wallet scans); the URL checks find no host on a `solana:` link, so only the length/density check applies and no one-tap fix shows (owner row 46) | ⚖ |
| B7.51 | Hand-off section padding in checkout | `HANDOFF_ROOT` `px-5 py-[clamp(--spacing(16),8cqi,--spacing(26))]`, a full-width page band | `CHECKOUT_HANDOFF` (`p-0`) where checkout places it in the pay column, so the column gap is the only space and the card lines up with the pay panel; the block keeps its own padding everywhere else (owner row 111) | ⚖ |

### B8. Checkout bill, methods and detail: paceui Bill Checkout; uai empty-state

paceui [Bill Checkout](https://paceui.com/blocks/app/payment) (`@paceui/app-payment-3`, licence not stated; owner rows 39, 41–43) ported whole in three parts: bill row (S1), methods list (S4), detail panel (S7 lines). uai [empty-state](https://uaiblocks.dev/components/empty-state) (`@uai/empty-state`; owner row 40) for S10. No headless run was allowed in this session, so every value row that needs a computed-style proof stays ❌ "proof pending".

**Bill (S1)** · [features/bill-row.tsx](../components/features/bill-row.tsx), [sections/checkout-bill.tsx](../components/sections/checkout-bill.tsx), [ui/bill-checkout.ts](../lib/ui/bill-checkout.ts), [pay/bill-checkout.ts](../lib/pay/bill-checkout.ts)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B8.1 | Bill status | Coloured word, `text-xs font-medium` (muted / emerald / amber), opacity + y swap | Restored as the source's coloured word (`BILL_STATUS_WORD` / `BILL_STATUS_INK`: `text-text-muted`, `text-success`, `text-warning`, plus `text-error` for UNMATCHED) with its `AnimatePresence` opacity / y swap; words for all six statuses (`BILL_STATUS_WORD`: Due, Part paid, Paid, Needs review, Expired, Cancelled; source words where the source has the state). `StatusTag` removed. The earlier pill cited "status never colour alone", but the word is text, so no rule forced it (owner row 49) | ❌ proof pending |
| B8.1b | Bill subtitle | `{ref} · Due now` / `· Paid via {method}` / `· Select a method to pay`, swapped by key | Restored via `billSubtitle` and `BILL_SUBTITLE_COPY` (plus wording for unmatched, expired and cancelled); `CheckoutBill` gained `paidVia`; the subtitle is a string so its swap fires (owner row 49) | ✅ |
| B8.2 | Status icon box | Receipt / check / alert; muted, `emerald-500`, `amber-500` solid | Invoice01 / Tick02 / AlertCircle (Hugeicons); `bg-muted` + `border`, `bg-success`, `bg-warning`, `bg-error` (error added for UNMATCHED) under `text-inverse` | ⚖ |
| B8.3 | Icon swap and line motion | 0.18s, (0.22,1,0.36,1), scale .75 / y 2px | `MOTION_DURATION.normal` 0.2s, `MOTION_EASE.out` (same curve); reduced motion crossfades at 120ms, no travel | ➖ |
| B8.4 | Row radius | `rounded-md` (8px) | Card role `rounded-card` 24px (shared role adapts, as B7.26) | ⚖ |
| B8.5 | Icon box radius | 8px | 10px `rounded-lg` (within 2px; concentric with the 24px card at 14px inset) | ➖ |
| B8.6 | Type | 14px / 600 title, 12px subtitle, 14px / 600 amount | `text-base` 14px / 600, `text-caption` 12px, `text-base` 14px / 600 + `figure` | ❌ proof pending |
| B8.7 | Added rows | Bill row only | Pays to (short address + CopyButton), Vendor receives (USDC), Network, Note (`BILL_COPY.noNote` when empty) in the same row style (owner row 41/42) | ⏸ |
| B8.8 | Live region | `aria-live="polite"` on the bill row | Restored: `BillRow` `live` prop, set on the status row (the `StatusTag` that replaced it is gone) | ✅ |
| B8.9 | Amount | `Intl` currency string | `formatFiat` visible (aria-hidden) + spoken form with the currency name (`spokenFiat`), spec P02-S1 | ⚖ |

**Token choice (S4)** · [sections/token-choice.tsx](../components/sections/token-choice.tsx), [features/token-method-row.tsx](../components/features/token-method-row.tsx), [features/excluded-token-row.tsx](../components/features/excluded-token-row.tsx), [features/method-meta.tsx](../components/features/method-meta.tsx), [features/token-icon.tsx](../components/features/token-icon.tsx), [features/token-safety-mark.tsx](../components/features/token-safety-mark.tsx)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B8.10 | Selection semantics | `<button aria-expanded>` per method, click the selected one to collapse; `updateSelection` ignored while processing | Restored: `TokenMethodRow` renders a native `button` with `aria-expanded` and `onToggle`; clicking the selected method folds it (owner row 50). `TokenChoice` gained `busy`, which locks selection like the source's guard (owner row 49). The Base UI radio group is gone; the earlier "spec: single-select group" was not a hard rule | ✅ |
| B8.11 | Groups | "Cash Payment", "Crypto Payment" | `PICKER_COPY.title` "Pay with" = scan `options` in server order (never sorted or filtered); spec addition kept by the owner (row 50): `PICKER_COPY.excluded` "Can't pay with" = `excluded` rows with `reasonText`, not selectable | ⏸ |
| B8.12 | Method meta line | fee summary • (zap) arrival summary | held • value • safety word + mark • covers / partial • fee covered • premium • Suggested (spec P02-S4) • (flash) `METHOD_ARRIVAL.summary` "In seconds": the arrival summary and its zap restored at the end of the line (owner row 49) | ⚖ |
| B8.13 | Method icon | CDN brand logos; per-method `iconBgClass` tile colour | Scan `logoUrl` if present, else Hugeicons Coins01; tile colour slot restored as `TokenIcon` `tone`, fed one of the eight identity tones hashed from the mint (`identityTile`), muted for excluded rows. CDN logos not used (owner brief) | ⏸ |
| B8.14 | Zap colour | `indigo-500` fill | `primary` fill | ⚖ |
| B8.15 | Method card border | `border` at rest and selected; hover a step on the edge (`border/80`) + `muted/20` wash | Restored `border` at rest and selected; the hover step is `border-dark` + `muted/20` (coordinator settlement: the A14 precedent, B4.31, holds that WCAG 1.4.11 does not require a boundary here, so the forced `border-dark` edge is gone) | ❌ proof pending |
| B8.16 | Method card radius | 8px | `rounded-card` 24px (shared role) | ⚖ |
| B8.17 | Focus | Browser default on the button | 2px `focus` outline at 2px offset around the whole card (`has-focus-visible`), PRI-B4 | ⚖ |
| B8.18 | Collapse spring | stiffness 340, damping 32, mass 0.8 | Same, `BILL_COLLAPSE_SPRING`; reduced motion: opacity only, 120ms | ❌ proof pending |
| B8.19 | Safety word | None | Spec addition kept by the owner (row 50): SAFE / CAUTION / RISKY / UNKNOWN word (`SAFETY_BADGE`) + Hugeicons mark in `SAFETY_TONE` ink, `SAFETY_LABEL` for screen readers | ⏸ |

**Price lines (S7)** · [sections/price-hold.tsx](../components/sections/price-hold.tsx), [features/price-hold-timer.tsx](../components/features/price-hold-timer.tsx), [hooks/use-countdown-announce.ts](../lib/hooks/use-countdown-announce.ts)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B8.20 | Detail rows | Amount, Method, Transaction fee, Estimated arrival | You pay (per line), Method (token symbols), Vendor receives, fee covered / repaid, one-time account setup, Estimated arrival (`METHOD_ARRIVAL.detail`), as a `dl`. Method and Estimated arrival restored (owner row 49); the quote-derived lines are the data the quote carries | ✅ |
| B8.21 | Time held | None | `SegmentMeter` (seconds left of `QUOTE_LOCK_SECONDS`, fed by `useCountdown` / `serverNow` via the page) inside `role="timer"`; announcements at 30s, 10s and expiry; "runs out soon" in text under 15s | ⚖ |
| B8.22 | Panel radius | 8px | 10px `rounded-lg` (within 2px) | ➖ |
| B8.23 | Buttons | shadcn `button` (registry dependency), 40px, 8px radius, Pay `bg-foreground` | The registry dependency `button` resolves to the project's button (taut), so the source's own Button usage is kept: default size 40px, pill (control radius role); Pay's fill maps to the action colour role `primary` | ⚖ |
| B8.24 | Busy | Spinner + "Processing..." label, both buttons disabled | Restored: `Spinner` (`size-3.5`) + `PRICE_HOLD_COPY.processing` "Processing..." inside the Pay button, disabled while paying (owner row 49; the taut spinner-only `loading` was not a hard rule) | ❌ proof pending |
| B8.25 | Paid / cancel effects | Internal: bill turns Paid, cancel turns "Needs payment" | Status comes from P02-S2; Cancel clears the selection; expired price swaps Pay for "Get a new price" | ⚖ |
| B8.26 | Demo timer | 650ms fake pay | Removed; Pay calls the `onPay` prop (S8 later) | ⚖ |

**Test money help (S10)** · [patterns/empty-state.tsx](../components/patterns/empty-state.tsx), [patterns/empty-state-action.tsx](../components/patterns/empty-state-action.tsx), [ui/empty-state.ts](../lib/ui/empty-state.ts), [ui/empty-state-context.ts](../lib/ui/empty-state-context.ts), [sections/test-money-help.tsx](../components/sections/test-money-help.tsx)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B8.27 | Client boundary | `createContext` with no directive | `"use client"` on the context module and both pattern files | ⚖ |
| B8.28 | Link action | `Button asChild` wrapping `<a>` | Styled `<a>` with taut `buttonVariants` + `tautSize xs` + the action variant (Base UI: links are not rendered through Button) | ⚖ |
| B8.29 | Deps | `uai-utils` cn, `uai-theme` tokens | `@/lib/utils/cn`, project tokens | ⚖ |
| B8.30 | Card and compact radius | 14px, 12px | `rounded-card` 24px (shared role) | ⚖ |
| B8.31 | Media radius | 12px / 10px | 10px `rounded-lg` | ➖ |
| B8.32 | Media inset highlight | `inset 0 1px 0` foreground 6% | `--shadows-empty-state-media` (exact; token exists) | ❌ proof pending |
| B8.33 | Type | Title 15/20, 13/18, xl; description 13/19, 12/17, 14/20; note 11.5 / 11 / 12px | `text-base` 14/20, `text-label` 13/18, `text-h3` 20/28; `text-sm` 13/20, `text-caption` 12/16, `text-base` 14/20; note `text-caption` 12/16 for all | ➖ |
| B8.34 | Title tracking | -0.01em | `--letter-spacings-heading` -0.015em (lint bans arbitrary tracking) | ⚖ |
| B8.35 | Page media numeral | Geist Mono, `clamp(3.5rem,10vw,6rem)` | Plex Mono, `text-h1` 28→40px (type role adapts) | ⚖ |
| B8.36 | Note colour | `subtle-foreground` | `text-muted` (ROW-B7: lowest step that reaches 4.5:1) | ⚖ |
| B8.37 | Action press and hover | `active:scale-[0.97]`, primary `brightness 1.08`, secondary 85/15 mix, 140ms out-quint | Same scale and brightness; secondary `--colors-empty-state-secondary-hover` (token exists); `--durations-fast` 120ms, `ease-out` (same curve) | ❌ proof pending |
| B8.38 | Action focus | `outline-2` offset 2 `ring` | taut ring 2px, offset 2px, `focus` | ➖ |
| B8.39 | Action height | `min-h-8` (32px) / 28px compact | taut `xs` 32px; compact keeps `min-h-7` | ❌ proof pending |
| B8.40 | S10 content | Generic | Title, one sentence, `DEVNET_FAUCETS` links (new tab, `NEW_TAB_HINT` sr-only), optional CopyButton for the buyer's address (spec: easy to copy on a phone), "Check again" primary (`onCheckAgain`), note "Test money has no real value." | ⚖ |

### B9. Auth: uai sign-in-card, sign-up-card

Owner rows 44, 47 and 48: uai [sign-in-card](https://uaiblocks.dev/components/sign-in-card) for P05 and uai [sign-up-card](https://uaiblocks.dev/components/sign-up-card) for P06, each in uai's own card, landed whole (row 48 replaces the stripped build of row 44). Code copied by hand from the registry JSON (`/r/sign-in-card.json`, `/r/sign-up-card.json`); page composition, copy and wrapper widths follow each demo's `usage.tsx`. All three variants (`card`, `split`, `compact`) are ported as the `variant` prop of [sections/sign-in-form.tsx](../components/sections/sign-in-form.tsx) and [sections/register-form.tsx](../components/sections/register-form.tsx); both pages use `card` (`AUTH_PAGE_VARIANT`, the demo default). The two sources share one chrome, so the source's context (`SignInCardContext`) lands once as [auth/auth-card-context.ts](../lib/auth/auth-card-context.ts) and its parts as the compound [patterns/auth-card.tsx](../components/patterns/auth-card.tsx); the per-variant classes (the source's `signInCardChrome`) are `authCardChrome` in [ui/auth-card.ts](../lib/ui/auth-card.ts). Rows under the sign-in card cover both cards. No headless run was allowed in this session, so every value row that needs a computed-style proof stays ❌ "proof pending".

**Sign-in card** · [patterns/auth-card.tsx](../components/patterns/auth-card.tsx), [patterns/auth-card-providers.tsx](../components/patterns/auth-card-providers.tsx), [patterns/form-card-header.tsx](../components/patterns/form-card-header.tsx), [patterns/text-field.tsx](../components/patterns/text-field.tsx), [patterns/password-field.tsx](../components/patterns/password-field.tsx), [patterns/form-card-alert.tsx](../components/patterns/form-card-alert.tsx), [patterns/form-card-submit.tsx](../components/patterns/form-card-submit.tsx), [sections/sign-in-form.tsx](../components/sections/sign-in-form.tsx), [ui/auth-card.ts](../lib/ui/auth-card.ts), [auth/constants.ts](../lib/auth/constants.ts), [actions/sign-in.ts](../lib/actions/sign-in.ts), [login/page.tsx](../app/%28auth%29/auth/login/page.tsx), [(auth)/layout.tsx](../app/%28auth%29/layout.tsx)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B9.1 | Dependencies | shadcn button, input, label, separator, toggle, checkbox; uai-theme, uai-utils; lucide; class-variance-authority | taut Button, taut Input (`unstyled`, carrying uai's control classes), cubby Field label and error, cubby Checkbox, project Separator (Base UI), a native toggle button, `cn`, Hugeicons, project tokens; the variant classes are a plain function, so cva is not needed (Base UI rule, icon-set lint) | ⚖ |
| B9.2 | Card radius | `card`, `split` 14px; `compact` 12px | `rounded-card` 24px for all three (shared card role, owner row 47) | ⏸ |
| B9.3 | Card padding, edge, surface | `p-5` / `p-6` / `p-3.5` by variant, 1px `border`, `bg-card` | Same padding per variant (`AUTH_CARD_PADDING`), `border-border`, `bg-card` (`background-alt`) | ❌ proof pending |
| B9.4 | Control height | 38px (`card`, `split`); 34px (`compact`) | `h-10` 40px (taut control role); `h-control-md` 36px; both within 2px | ➖ |
| B9.5 | Control radius | 10px; `compact` 8px | `rounded-lg` 10px for all three (compact snaps within 2px to the card's control radius) | ❌ proof pending |
| B9.6 | Control boundary | `border` (uai hairline) | `border-border`, as the source: WCAG 1.4.11 does not require a boundary here (A14 settlement, precedent B4.31); the earlier forced `border-dark` was not a hard rule and is reverted (owner, border complaint 2026-12-13) | ✅ |
| B9.7 | Control hover border | Steps from `border` to `border-strong` | Steps from `border` to `border-dark` (the project's stronger border role) | ❌ proof pending |
| B9.8 | Focus ring | 3px `primary` at 24%; invalid 3px `destructive` at 22% | 3px `focus` at full strength; invalid 3px `error` (a 24% ring fails WCAG 1.4.11; brief) | ⚖ |
| B9.9 | Invalid edge | `destructive` at 70% | `border-error` | ⚖ |
| B9.10 | Type | Title 17/24 600 −0.015em (compact 15/20); description 13/18 (compact 12.5/18); label 12.5/16 500; input 13px (compact 12.5px); divider and field message 11.5/16; options, footer, error, consent 12/16 | Title `text-h4` 18/24 600 (compact `text-h6` 14/20) with the heading tracking (−0.015em, exact); description `text-sm` 13/20 (compact `text-caption` 12/16); `text-label` 13/18 500; `text-sm` for every control; `text-caption` 12/16 for the rest. Shared type roles, each within 2px | ➖ |
| B9.11 | Title element | `h2`, body face | `h1` (the page has no other heading); takes the display face and width from the `h1` base rule | ⚖ |
| B9.12 | Colours | `muted-foreground`, `subtle-foreground`, `primary-ink`, `destructive-ink`, `destructive/10`, `secondary`, `success-ink`, `primary/16` | `text-muted` (A19, also for subtle), `primary-dark` links, `error` text, `error-light` wash, `secondary` (`background-muted`), `success`, `primary-light` (brief colour roles) | ⚖ |
| B9.13 | Error edge | `inset 0 0 0 1px` destructive 24% | `--shadows-auth-error` (exact, on `error`) | ❌ proof pending |
| B9.14 | Submit press and hover | `active:scale-[0.97]`, `hover:brightness-[1.08]` | `--scales-auth-press` 0.97, `--brightness-auth-hover` 1.08 (exact); no scale under reduced motion | ❌ proof pending |
| B9.15 | Submit and provider buttons | shadcn Button, pill, 2px `ring` outline offset 2; submit `bg-primary` / `primary-foreground`, disabled 60% | taut Button (pill, 2px `focus` ring offset 2, ripple); submit `bg-primary` with its paired foreground `text-inverse`; disabled 60% kept | ⚖ |
| B9.16 | Busy spinner | lucide LoaderCircle `animate-spin` | taut Spinner `xs` (16px), hidden from assistive technology; the label says "Signing in…" | ⚖ |
| B9.17 | Enter motion | tw-animate-css `fade-in-0 zoom-in-75` (toggle icon), `fade-in-0 slide-in-from-top-1` (error), `zoom-in-50` (guide tick), `slide-in-from-bottom-1` 240ms (verification) | `@starting-style` (`starting:`) opacity, scale 75% / 50% and ±4px travel, on `--durations-fast` / `-normal` and `--timing-functions-out`; travel dropped under reduced motion through `usePrefersReducedMotion` (tw-animate-css is not installed) | ⚖ |
| B9.18 | Password toggle | shadcn Toggle; label swaps "Show password" / "Hide password"; outline offset −3px | Native button with `aria-pressed`, fixed label "Show password" (APG: the label never changes with the state), `aria-controls`; offset `--outline-offsets-focus-inset` −2px (within range); 44px target on coarse pointers (brief) | ⚖ |
| B9.19 | Field message | `role="alert"` on each invalid message | Base UI field error with no role; field errors are summarised in the error summary, which takes focus and is an alert, so nothing is announced twice (C36: errors summarised and assertive) | ⚖ |
| B9.20 | Label | shadcn Label, stays the text colour when invalid | cubby `FieldLabel` (turns `error` when invalid) | ⚖ |
| B9.21 | Copy | Demo: "Welcome back", "Sign in to continue to your workspace.", "Continue with SSO", "Continue with GitHub", "or continue with email", "Email", "Password", "Remember me", "Forgot password?", "Sign in" / "Try again" / "Signing in…", "New here? Create an account" | The same strings, verbatim, in `SIGN_IN_TITLE`, `SIGN_IN_DESCRIPTION`, `AUTH_PROVIDERS`, `SIGN_IN_FIELDS`, `SIGN_IN_LABEL`, `SIGN_IN_COPY`. The browser title stays "Sign in" (`SIGN_IN_LABEL`) | ❌ proof pending |
| B9.22 | Error copy | Demo error slot "We could not sign you in. Check your details and try again."; field message "That password did not match…" | Error slot carries the spec's messages (`INVALID_CREDENTIALS`, throttled, offline). No password field message: it would say which field failed, which P05 forbids (OWASP generic authentication error) | ❌ owner call |
| B9.23 | Providers fieldset | SSO and GitHub buttons (lucide Building2, Code2 at stroke 1.8, 16px), legend "Sign-in providers", `secondary` fill, hover `color-mix(secondary 85%, foreground)`, press 0.97, disabled 50% while submitting | Restored. Hugeicons `Building06Icon` and `SourceCodeIcon` (icon-set lint) at stroke 1.8 and 16px; `bg-secondary`; hover `--colors-auth-provider-hover` (the source's mix, exact, on `background-muted` and `text`); `--scales-auth-press`; disabled 50% while submitting. Each click calls the optional `onProvider` prop; the pages pass none because the backend has no OAuth endpoint | ❌ proof pending |
| B9.24 | Divider | Two separators and "or continue with email" ("or" in `split`, vertical rules from `sm`), 11.5/16 `subtle-foreground` | Restored with the same labels and split behaviour; project Separator (Base UI), `aria-hidden`; `text-caption` `text-muted` | ❌ proof pending |
| B9.25 | Forgot password link | `Forgot password?` beside Remember me | Restored on the same row, linking to `FORGOT_PASSWORD_ROUTE` (`/auth/forgot-password`). The page does not exist yet and the backend has no reset endpoint | ❌ proof pending |
| B9.26 | Remember me | Native checkbox, checked by default, no behaviour | Rendered and wired: unchecked keeps the session cookie for the browser session only; checked keeps `SESSION_MAX_AGE` (owner row 46) | ⏸ |
| B9.27 | `split` and `compact` variants | Three variants: header, title, description, body grid, group gap, control height and radius, footer per variant; `split` lays providers, divider and fields in three columns from `sm` | All three ported as the `variant` prop (`authCardChrome`); the pages use `card` | ❌ proof pending |
| B9.28 | Width | Demo wrapper 380px (`split` 680px, `compact` 320px) | `--measures-sign-in` 23.75rem, `--measures-auth-split` 42.5rem, `--measures-auth-compact` 20rem (exact) | ❌ proof pending |
| B9.29 | Placement | Demo canvas centres the card both ways | `AUTH_CANVAS` in the auth layout: full-height flex, centred both ways, with the mobile gutter and section margin around it | ❌ proof pending |
| B9.30 | Throttled state | Not in source | 429 from the backend returns "Too many attempts. Try again in N seconds." from `Retry-After` (spec C36). The C27 live countdown is not wired | ⚖ |

**Sign-up card** · [patterns/auth-card-consent.tsx](../components/patterns/auth-card-consent.tsx), [patterns/auth-card-verification.tsx](../components/patterns/auth-card-verification.tsx), [sections/register-form.tsx](../components/sections/register-form.tsx), [sections/register-fields.tsx](../components/sections/register-fields.tsx), [sections/register-password-guide.tsx](../components/sections/register-password-guide.tsx), [auth/password-rules.ts](../lib/auth/password-rules.ts), the shared patterns above, [actions/register.ts](../lib/actions/register.ts), [validations/auth.ts](../lib/validations/auth.ts), [register/page.tsx](../app/%28auth%29/auth/register/page.tsx)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B9.31 | Chrome | Same classes as the sign-in card | Same as B9.2–B9.20, one class file and one compound pattern | ⚖ |
| B9.32 | Providers and divider | SSO and GitHub, legend "Sign-up providers", "or create with email" | Restored, as B9.23 and B9.24 | ❌ proof pending |
| B9.33 | Fields | Name, Work email, Password | The same, with uai's labels; plus an optional phone field (`type="tel"`, `autocomplete="tel"`; spec P06 addition). The password is never asked twice (C37) | ⚖ |
| B9.34 | Password guide | "At least 8 characters", "One number or symbol"; lucide Check / Circle at strokes 2.2 / 1.6; met turns `muted-foreground` with a `success-ink` tick | Both source rules, verbatim, plus the spec addition "No more than 72 characters" (V-BR21); Hugeicons Tick02 / Circle at the same strokes; met turns `text-muted` with a `success` tick; shown as the field's description | ❌ proof pending |
| B9.35 | "One number or symbol" enforcement | The demo refuses the submit until both rules are met | The Server Action refuses it too (`signUpSchema`, `PASSWORD_RULES.numberOrSymbol`). The backend's `RegisterDto` checks length only, so a direct API call can still set such a password | ❌ backend gap |
| B9.36 | Consent checkbox | shadcn Checkbox 14px, 4px radius, 1px `subtle-foreground` border, primary fill, 12px tick; "I agree to the Terms and Privacy Policy." with links; `required` | Restored: cubby Checkbox (Base UI) `primary`, 14px, `rounded-sm` 4px, 12px tick; the same sentence verbatim; Terms → `TERMS_ROUTE` (`/terms`), Privacy → `PRIVACY_ROUTE` (`/privacy`); neither page exists yet. Required: the Server Action refuses without it (`CONSENT_REQUIRED`, linked from the error summary) and does not send it, since the backend has no consent field | ❌ proof pending |
| B9.37 | Consent boundary and focus | 1px `subtle-foreground` border; 2px `ring` outline offset 2 | The cubby checkbox's 2px inset `border-dark` ring (A14 settled: the ring is the only sign of the control) and its own focus outline | ⚖ |
| B9.38 | Consent default | Demo `defaultChecked` | Unchecked: a pre-ticked box is not valid consent (GDPR Art. 4(11), Recital 32; CJEU C-673/17 Planet49) | ⚖ |
| B9.39 | Verification state | "Check your inbox" / "We sent a verification link to …", MailCheck in a `primary/16` circle, "Open the link…", "Use another email" | Ported whole (`AuthCardVerification`, Hugeicons `MailCheckIcon`, `primary-light` circle, `rounded-cubby-lg` 12px panel, `role="status"`); "Use another email" returns to the form. Never reached today: the backend signs the user in at once and sends no verification email, so the action never returns `verification` | ❌ backend gap |
| B9.40 | Copy | Demo: "Create your account", "Start with SSO or use your work email.", "Create account" / "Try again" / "Creating account…", "Already have an account? Sign in" | The same strings, verbatim, in `REGISTER_COPY`. The browser title stays "Create account" | ❌ proof pending |
| B9.41 | Error copy | Demo error slot "We could not create your account. Review the password and try again."; field message "Meet both password requirements and try again." | Error slot carries the spec's outcomes (B9.42); each field error names its rule (`PASSWORD_RULES`, `FULL_NAME_REQUIRED`, `CONSENT_REQUIRED`) in the error summary | ❌ owner call |
| B9.42 | Outcomes | Demo timer: verification or error | 409 says the account exists, with a link to sign-in that keeps the email; created but no token shows `SESSION_UNAVAILABLE` with a sign-in link; success signs in and opens P08 `SETTINGS_ROUTE` (C37) | ⚖ |
| B9.43 | Width | Demo wrapper 400px (`split` 680px, `compact` 320px) | `--measures-sign-up` 25rem, then the shared `split` and `compact` widths (exact) | ❌ proof pending |

### B10. P02-S3 wallet connect: ndeko integrations-01

Owner rows 52 and 53: ndeko [integrations-01](https://ui.ndekocode.dev/view/blocks/integrations/integrations-01/present) lands whole inside the taut dialog, mapped to wallets, plus the account view and none-view links in ndeko's style. Code copied by hand from the registry JSON (`/r/integrations-01.json` and its registry dependencies `tabs`, `motion-number`, `button`, `input`, `animated-size`, `icons`, `theme`, `utils`, `use-prefers-reduced-motion`). Compared headless at 1440, dark, against the demo frame [/view/blocks/integrations/integrations-01](https://ui.ndekocode.dev/view/blocks/integrations/integrations-01): card padding 16px, keycap 36px / 10px / gradient and edge, pill 28px / 12px / 10px padding, title 14/20 500, description 13px with 12px top margin, tab 28px / 13px 500 / 12px padding / 8px, segmented list 2px padding / 10px / 5% fill, indicator 8px with the 15% ring and `0 1px 2px` 8% shadow at 200ms, search 32px / 32px and 36px insets / 8px / 13px all measured equal. Shots in `/tmp/wallet/`.

Files: [sections/wallet-connect.tsx](../components/sections/wallet-connect.tsx), [sections/wallet-choose.tsx](../components/sections/wallet-choose.tsx), [features/wallet-grid.tsx](../components/features/wallet-grid.tsx), [features/wallet-card.tsx](../components/features/wallet-card.tsx), [features/wallet-connect-button.tsx](../components/features/wallet-connect-button.tsx), [features/wallet-connect-empty.tsx](../components/features/wallet-connect-empty.tsx), [features/wallet-search.tsx](../components/features/wallet-search.tsx), [features/wallet-logo.tsx](../components/features/wallet-logo.tsx), [features/wallet-account.tsx](../components/features/wallet-account.tsx), [features/wallet-none.tsx](../components/features/wallet-none.tsx), [features/wallet-trigger.tsx](../components/features/wallet-trigger.tsx), [ui/ndeko-tabs.tsx](../components/ui/ndeko-tabs.tsx), [ui/wallet-connect.ts](../lib/ui/wallet-connect.ts), [ui/ndeko-tabs.ts](../lib/ui/ndeko-tabs.ts), [wallet/connect.ts](../lib/wallet/connect.ts), [wallet/connect-copy.ts](../lib/wallet/connect-copy.ts), [hooks/use-coarse-pointer.ts](../lib/hooks/use-coarse-pointer.ts), [hooks/use-page-url.ts](../lib/hooks/use-page-url.ts); wired in [sections/checkout-pay.tsx](../components/sections/checkout-pay.tsx), errors published from [providers/wallet-provider.tsx](../components/providers/wallet-provider.tsx)

**Block** (`index.tsx`, `integration-card.tsx`, `data.ts`)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B10.1 | Registry dependencies | `animated-size`, `brand-logos`, `button`, `icons`, `input`, `motion-number`, `tabs`, `theme`, `use-prefers-reduced-motion`, `utils` | Reused the ndeko ports already in the project (`NdekoAnimatedSize`, `NdekoButton`, `NdekoInput`, `usePrefersReducedMotion`); `tabs` ported as `ndeko-tabs` (B10.30–B10.34); `motion-number` was ported as `ndeko-motion-number` and is now replaced by devl's `Roll` (owner row 72, B10.35); `icons` are Hugeicons in the source too (B10.24); the `theme` pieces used here (`keycap-3d`, `hairline-ring`, shadows) land as tokens (B10.12, B10.13); `utils` is the project `cn` (tailwind-merge alone, `docs/stack.md`): no class here pairs `hairline-ring` with a ring width, so ndeko's extra merge groups change nothing. `brand-logos` is not ported: each wallet brings its own icon (B10.8) | ✅ |
| B10.2 | Connect behaviour | Simulated: `connect` sets `connecting`, a 900ms timer (`CONNECTING_MS`) resolves through `outcomeOf` (QuickBooks fails its first attempt via `needsApproval`), `attempts` per card, `INITIALLY_CONNECTED` | Real wallet state from `useWalletConnect` (owner row 53): `pending` drives Connecting, the connected adapter drives Connected, `errorFor(name)` drives Try again; Connect and Try again call `choose(name)`, Disconnect calls `disconnectWallet`. The derivation is `connectStateOf` in [wallet/connect.ts](../lib/wallet/connect.ts) (unit-tested) | ⏸ |
| B10.3 | Error source | `needsApproval` on the first attempt | Adapter errors published by `WalletProvider` `onError` → `setWalletError` (it had no caller before, so no error could reach a card); `rejected`, `notReady` and `failed` map to the failed state with `WALLET_COPY.rejected/notReady/failed(name)` (owner row 53). Proof: a rejecting fake wallet shows Connecting, then Try again with the folded message, the pill's `aria-describedby` pointing at it | ⏸ |
| B10.4 | Views (tabs) | All, Connected, Communication, Files and docs, Finance, Developer | All, Detected, Connected (owner row 53). Detected = an installed wallet (`readyState` Installed, new `detected` field on `WalletOption`); Connected keeps its count badge | ⏸ |
| B10.5 | Data | `INTEGRATIONS` (12 tools), `CATEGORIES`, `PAGE`, `APPROVER` | `useWalletConnect().options` (the browser's wallets); no seed data | ⏸ |
| B10.6 | Page shell | Full page: `bg-background min-h-dvh`, `max-w-5xl px-4 py-6 md:px-6 md:py-10`, `gap-5` | Taut dialog (owner row 52): `sm:max-w-5xl` (64rem, the source's width) for the wallet list; taut header `px-6 pt-6`, panel `px-6 pt-5` so the header-to-controls gap stays 20px (`gap-5`); bottom sheet below `sm` (taut). The account and none views keep taut's default `max-w-lg` (session call, see B10.40) | ⏸ |
| B10.7 | Header | `h1 text-lg font-semibold` (18/28) + `text-[13px]` muted description, counter right (`flex-wrap items-end justify-between gap-x-6 gap-y-2`) | Same row and counter inside taut `DialogHeader`; the title is taut's `DialogTitle` (`h2`, the dialog's heading element) carrying the source's look: `text-h4` (18px, the project's 18px type role) `font-semibold text-balance` in the body face (owner row 57, replacing the earlier taut `text-h3` 20px). Description is taut's `DialogDescription` | ✅ |
| B10.8 | Card logo | `BrandLogo` inline SVG, `size-4.5`, inside the keycap | The adapter's own `data:` URI icon at 18px (owner row 53) through `next/image` with `unoptimized`: `@next/next/no-img-element` bars a raw `<img>`, and data URIs are never optimised. `alt=""` (the name sits beside it) | ⚖ |
| B10.9 | Card second line | Category label (`text-xs` muted) | Readiness: "Installed in this browser" (detected) or "Opens your wallet app" (owner row 53 mapping) | ⏸ |
| B10.10 | Card description | One sentence per tool | `WALLET_DIALOG_COPY.cardDescription(name)`: "Pay this bill from {name}. You approve each payment there." (owner row 53: "a description line") | ⏸ |
| B10.11 | Card radius | `rounded-xl` 14px | `rounded-card` 24px (shared card role, as B8.16). Measured 24px | ⚖ |
| B10.12 | Card surface | `bg-card hairline-ring ring-border shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:bg-foreground/[0.03]` | Same classes; the shadow is `--shadows-ndeko-card` holding the exact value (lint bars a bracketed colour). Measured: 1px border ring + `0 1px 2px` at 4%, 3% foreground in dark | ✅ |
| B10.13 | Keycap | `keycap-3d`: `#ffffff → #f1f2f4` gradient, hairline `--border` edge, `inset 0 -1px 0` 5%, `0 1px 1.5px` 5%; dark `hsl(240 5% 16%) → 12%` with `inset 0 1px 0` white 6% | `ndeko-keycap` utility on `--gradients-ndeko-keycap` and `--shadows-ndeko-keycap`, exact values in both themes (a signature 3D material, carried as character); the edge reads the project `border`. Measured: same gradient and inset values | ✅ |
| B10.14 | Card type | Title `text-sm` 14/20 500; second line `text-xs` 12/16; description `text-[13px] leading-relaxed` (13/21.1) | `text-base` 14/20 500 and `text-caption` 12/16 (exact); description `text-sm` 13/20 (shared type role, 1.1px tighter, within range). Measured | ➖ |
| B10.15 | Error line | `text-destructive-ink text-xs leading-relaxed` (12/19.5), `pt-2`, height-and-fade presence | `text-error text-caption` (12/16: the caption role's line height, 3.5px tighter; shared type role adapts), `pt-2` and the same presence; under reduced motion it fades only (source) | ⚖ |
| B10.16 | Colours | `success/10`, `text-success-foreground`, `ring-success/25`, `dark:bg-success/15`; `destructive-ink`; `muted-foreground`; `primary` | `success` role at the same alphas with `text-success` (the success text role); `error`; `text-muted`; ndeko button primary map (B2.15) | ⚖ |
| B10.17 | Pill | One `Button size=sm`, label and glyph swapped with `AnimatePresence popLayout`, `AnimatedSize` width, `focusableWhenDisabled`, `aria-label` "{label}: {name}", `aria-describedby` the error when failed | Same structure on `NdekoButton` and `NdekoAnimatedSize`; labels Connect / Connecting / Connected / Try again verbatim. Measured 28px, 12px, 10px inset, pill radius | ✅ |
| B10.18 | Disconnect | Ghost `sm` "Disconnect", `aria-label` "Disconnect {name}", swaps in beside the pill | Same, `NdekoButton` ghost; shows when the card is Connected, which a wallet list reaches through Switch wallet (B10.38) | ✅ |
| B10.19 | Grid and list motion | `grid gap-3 sm:grid-cols-2 lg:grid-cols-3`, `motion.li` scale 0.98 fade, `layout="position"` off under reduced motion, `AnimatedSize` around list and empty view | Same | ✅ |
| B10.20 | Motion timing | Card 200ms / exit 120ms `[0.23,1,0.32,1]`; swap 150ms `[0.2,0,0,1]`; presence exit 140ms; layout spring bounce 0 / 0.3s; swap variants scale 0.6 + blur 2px | `MOTION_DURATION.normal` / `fast` on `MOTION_EASE.out`; swap and exit on `fast`; spring kept exact (`NDEKO_SPRING`); variants exact (owner row 19: plain ease and ms differences struck) | ➖ |
| B10.21 | Search | `type=search`, icon `start-2.5 size-4`, `ps-8 pe-9`, clear button `size-6 end-1.5 rounded-md` with `ring-ring/25` 3px focus | Same on `NdekoInput`; clear button `rounded-ndeko-md` (8px, exact) | ✅ |
| B10.22 | Escape in search | Always clears the query and `preventDefault` | Clears when there is a query and stops the event; on an empty query Escape reaches the dialog and closes it (APG dialog: Escape closes; FEEL-B10 stack order). Proof: first Escape empties the field with the dialog open, second closes it and focus returns to the trigger | ⚖ |
| B10.23 | Search boundary | Input `ring-foreground/12` (`/15` dark) | Same, through the shared `NdekoInput` (owner row 56; A14 settlement) | ✅ |
| B10.24 | Icons | ndeko `icons`: Hugeicons `BlocksIcon`, `Search01Icon`, `Cancel01Icon`, `Tick02Icon`, `LoaderCircleIcon`, `RefreshCwIcon`, stroke 1.75, `aria-hidden` | The same Hugeicons free glyphs at `NDEKO_ICON_STROKE` 1.75, `aria-hidden` | ✅ |
| B10.25 | Focus rings | Clear button and tabs: 3px `ring/25` | 3px at full `focus` (a 25% ring fails WCAG 1.4.11, as B2.14) | ⚖ |
| B10.26 | Touch targets | Tabs 28px, clear 24px, search 32px, pills 28px | 44px on coarse pointers (PRI-B11, owner row 30, as B2.19); the clear button fills the 44px field's end (`pointer-coarse:end-0`) and the field's end inset grows to `pe-11` so text clears it. Proof under touch emulation: tabs, field and clear 44px | ⚖ |
| B10.27 | Empty views | Nothing connected: `BlocksIcon` keycap, "Nothing connected yet", hint, outline "Browse all"; no match: `SearchIcon` keycap, "No integration matches “q”", per-view hint, outline "Clear search" with X | Same layout, keycaps and buttons; copy adapted to wallets (owner row 53): "Nothing connected yet", "Connect a wallet from the full list and it shows up here", "No wallet matches “q”", "Try the name of a wallet or a word from what it does", "Only detected/connected wallets are searched here, clear the search or open All". Title `text-sm` 14px 500 → `text-base` (exact), hint 13px → `text-sm` (exact) | ⏸ |
| B10.28 | Tab count badge | `bg-foreground/[0.06]`, `h-4 min-w-4 rounded-full px-1 text-[11px]`, `MotionNumber` | Same with `text-caption` 12px (within range); the number rolls through devl's `Roll` (owner row 72, B10.35) | ➖ |
| B10.29 | Copy | Integrations copy ("Search integrations", "Show integrations", "tool(s) connected") | `WALLET_DIALOG_COPY` in [wallet/connect-copy.ts](../lib/wallet/connect-copy.ts): "Search wallets", "Show wallets", "wallet(s) connected", "Clear search"; title and description from `WALLET_COPY` (owner row 53) | ⏸ |

**Tabs** (`registry/ndeko/ui/tabs.tsx` → [ui/ndeko-tabs.tsx](../components/ui/ndeko-tabs.tsx), classes in [ui/ndeko-tabs.ts](../lib/ui/ndeko-tabs.ts))

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B10.30 | Parts | Base UI `Tabs.Root`, `List` with `underline` / `segmented` variants and an `Indicator`, `Tab`, `Panel`, aliases | Ported whole: both variants, panel, and the `NdekoTabsContent` / `NdekoTabsTrigger` aliases | ✅ |
| B10.31 | Timing | Indicator 300ms (underline) / 200ms (segmented) `ease-out-strong`; tab colour 150ms | `--durations-slow` / `--durations-normal` / `--durations-fast` on `--timing-functions-out` (lint bars literal durations; owner row 19). Measured 200ms on the segmented indicator | ➖ |
| B10.32 | Indicator shadow | `shadow-[0_1px_2px_rgb(0_0_0/0.08)]` | `--shadows-ndeko-tab`, exact (lint bars a bracketed colour). Measured | ✅ |
| B10.33 | Radii and type | `rounded-md` 8px, `rounded-sm` 6px, `rounded-lg` 10px; `text-[13px]` | `rounded-ndeko-md` 8px, `rounded-md` 6px, `rounded-lg` 10px; `text-sm` 13px (exact). Measured | ✅ |
| B10.34 | Focus, disabled, touch | 3px `ring/25`; 50% disabled; 28px / 36px tabs | 3px full `focus` (B10.25); `opacity-disabled` (0.5, same); 44px on coarse pointers (B10.26) | ⚖ |

**MotionNumber** (`components/core/motion-number.tsx`): replaced by devl's `Roll` (owner row 72)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B10.35 | Rolling number | ndeko `MotionNumber`: digit strips of three wheels, place-keyed slots, `sr-only` spoken value | Owner row 72: devl's `Roll` replaces it project-wide. The header counter and the Connected tab count render [ui/devl-roll.tsx](../components/ui/devl-roll.tsx) with `text={String(count)}`; the ndeko port and its logic file are deleted. Proof (fake Wallet Standard wallet, 1440 light): "0 wallets connected" with the digit's box 339–354px against the words' 337–354px, bottoms aligned; axe clean in dark. Roll itself is B14.3 | ⏸ |
| B10.36 | Timing | Strip `duration-500` on the out curve; slot fade 200 / 120ms; layout spring bounce 0 / 0.5s | Gone with the port; the counter now moves on devl's spring (B14.3) | ➖ |

**Owner additions** (rows 52 and 53, in ndeko's style)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B10.37 | Trigger | Not in source | [features/wallet-trigger.tsx](../components/features/wallet-trigger.tsx) on `NdekoButton`: idle primary "Connect wallet"; restoring outline, disabled but focusable, `LoaderCircleIcon` spinning, "Reconnecting…", `aria-busy`; connected outline with the adapter's 16px icon and `shortAddress` in `addr`, accessible name "Wallet: {name}, {short}" (WCAG 2.5.3, the visible text is inside the name). A Base UI detached `Dialog.Trigger` (`handle`) so both trigger spots open one dialog with `aria-haspopup` and `aria-expanded`. 44px on coarse pointers (measured) | ⏸ |
| B10.38 | Account view | Not in source | [features/wallet-account.tsx](../components/features/wallet-account.tsx): title `WALLET_COPY.accountTitle`, description `connectedWith(name)`; one ndeko card (surface, keycap with the wallet icon, name, "Connected" in `success`, full address in `addr`) with outline `sm` "Switch wallet" and ghost `sm` "Disconnect". Switch wallet opens the ndeko list, where the connected card shows the Connected pill and Disconnect (measured) | ⏸ |
| B10.39 | None view | Not in source | [features/wallet-none.tsx](../components/features/wallet-none.tsx) in the ndeko empty-view layout: `Wallet01Icon` keycap, `noneTitle`, then by pointer: fine pointer `noneDesktop` with outline "Get Phantom" / "Get Solflare" (`HANDOFF_STORES`, new tab, `ArrowUpRightIcon`) and ghost "Reload page"; coarse pointer `noneMobile` with primary "Open in Phantom" / "Open in Solflare" (`browseUrl` deep links). The pointer and page URL are read through `useSyncExternalStore` (`useCoarsePointer`, `usePageUrl`), never during render. Proof under touch emulation: the two browse links at 44px | ⏸ |
| B10.40 | Dialog width per view | Not in source | Wallet list 64rem; account and none views stay at taut's `max-w-lg`, since one card or one message does not need the wide frame. Session call, for the owner to confirm | ❌ owner call |
| B10.41 | Placement | Not in source | [sections/checkout-pay.tsx](../components/sections/checkout-pay.tsx): in the connect stage the trigger sits under `PAY_COPY.connect`; once connected the connected trigger heads the pay panel. The old "Reconnecting…" line is now the trigger's restoring state, so the line always reads `PAY_COPY.connect` | ⏸ |
| B10.42 | Close button | Not in source (a page) | Taut's own dialog close (`showCloseButton`), part of the dialog the owner picked; it stays 36px on touch, which is the shared primitive's size (left for the owner, see report) | ⏸ |

### B11. P03 Receipt: karaui invoice (owner row 63)

Source: karaui [invoice](https://karaui.kamisama-v0.my.id/components/blocks/invoice) registry item, 12 files. Landed: [sections/receipt-sheet.tsx](../components/sections/receipt-sheet.tsx) (the `Invoice` article), [sections/receipt-payments.tsx](../components/sections/receipt-payments.tsx), [sections/receipt-totals.tsx](../components/sections/receipt-totals.tsx), [sections/receipt-actions.tsx](../components/sections/receipt-actions.tsx), [features/receipt-stamp.tsx](../components/features/receipt-stamp.tsx), [features/receipt-status-badge.tsx](../components/features/receipt-status-badge.tsx), [features/receipt-party.tsx](../components/features/receipt-party.tsx), [features/receipt-payment-row.tsx](../components/features/receipt-payment-row.tsx), [features/receipt-payment-card.tsx](../components/features/receipt-payment-card.tsx), [features/receipt-signature.tsx](../components/features/receipt-signature.tsx), [features/receipt-due.tsx](../components/features/receipt-due.tsx); primitives [ui/karaui-button.tsx](../components/ui/karaui-button.tsx), [ui/karaui-stateful-button.tsx](../components/ui/karaui-stateful-button.tsx), [ui/karaui-stateful-text.tsx](../components/ui/karaui-stateful-text.tsx), [ui/karaui-magnetic.tsx](../components/ui/karaui-magnetic.tsx), [ui/karaui-badge.tsx](../components/ui/karaui-badge.tsx), [ui/karaui-badge-count.tsx](../components/ui/karaui-badge-count.tsx), [ui/karaui-number-ticker.tsx](../components/ui/karaui-number-ticker.tsx); classes and motion in [ui/karaui.ts](../lib/ui/karaui.ts), [ui/karaui-badge.ts](../lib/ui/karaui-badge.ts), [ui/receipt.ts](../lib/ui/receipt.ts); data mapping in [receipt/sheet.ts](../lib/receipt/sheet.ts).

**Retokens**

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B11.1 | Sheet | `rounded-3xl border-border bg-card p-5 max-w-2xl` | `rounded-card` (24px, exact), same border, surface, padding and width; `RECEIPT_PAGE_CLASS` widened from `max-w-prose` to `max-w-2xl` so the source width holds | ✅ |
| B11.2 | Print ink | `print:bg-white text-black`, `text-neutral-500/600`, `border-neutral-300/200` | Tokens holding the exact Tailwind values: `print-paper`, `print-ink`, `print-muted` (0.556), `print-secondary` (0.439), `print-rule` (0.87), `print-rule-light` (0.922) | ✅ |
| B11.3 | Type | `text-[11px]` labels, `text-sm` body, `text-lg` title and stamp, `text-xs`; badge `text-[10px]/[11px]/[13px]` | 11px on `text-micro` keeping the source's `font-medium tracking-wide` (badge: `tracking-normal`); 14px on `text-base`; 18px on `text-h4` (line height 24 vs 28, adapted to the role); 12px `text-xs` (exact); 13px `text-sm` (exact); 10px count on `text-micro` 11px (within range) | ✅ |
| B11.4 | Stamp tracking | `tracking-[0.2em]` | `--letter-spacings-stamp` 0.2em, exact (lint bars arbitrary tracking) | ✅ |
| B11.5 | Badge colours | `color-mix` of `--success/--warning/--destructive` into background and foreground; solid fills with mixed ink; outline `border-border-strong` | Soft: the state role's wash and text (`X-light`, `X`) with the source's edge mix as an opacity modifier (`border-success/32`, `warning/40`, `error/30`); solid: `X` fill under `text-inverse` (brief, TOK-B5 pairs); outline `border-dark`. Lint bars bracketed colour functions | ✅ |
| B11.6 | Button sizes | `h-8` / `h-10` / `h-12`, `text-sm` / `text-base` | Control height roles `control-sm` 32 (exact) / `control-md` 36 / `control-lg` 44 (shared role, adapted); 14px `text-base`, 16px `text-lg`; disabled `opacity-disabled` (0.5, same) | ✅ |
| B11.7 | Motion | `EASE_OUT [0.16,1,0.3,1]`; row 0.3s; ticker 0.6s; exits 0.12 to 0.16s | `MOTION_EASE.out` and `MOTION_DURATION` tiers (owner row 19); springs `SPRING_PRESS`, `SWAP`, `PANEL`, `LAYOUT`, `MOUSE` kept exact as `KARAUI_SPRING_*`; ripple and pulse 1.6s kept (ambient, not a tier) | ➖ |
| B11.8 | Focus | Badge remove `outline-none ring-2 ring-current/40`; buttons none | The project's root `:focus-visible` (pagecraft, Focus) | ⚖ |

**Hard-rule changes**

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B11.9 | Reduced-motion read | motion `useReducedMotion()` read during the first client render; `reduce` changes markup (pulse dot, cascade letters, ripple layer), which is React #418 on the source's own preview | `usePrefersReducedMotion` (`useSyncExternalStore`, server snapshot `false`) in every ported part. Bug fix: hydration correctness | ⚖ |
| B11.10 | Hover capability | `useHoverCapable` sets state in an effect | Same query through `useSyncExternalStore` (`HOVER_CAPABLE_QUERY`); hydration-safe and clear of `react-hooks` set-state-in-effect | ⚖ |
| B11.11 | Rows and ticker without scripts | `motion.tr` `initial={{opacity:0,y:6}}` and digits `initial={{y:0}}` render invisible rows and zeroed digits in server HTML | Rows use the existing `trx-in` keyframes (opacity 0, 6px, the same travel) with a `--durations-stagger` delay per row; digits render at their value (`initial={false}`) and roll in with a CSS `karaui-digit-in` keyframe from 0. Owner row 63: the proof reads with scripts off. Under reduced motion both drop the travel (source: an opacity fade) | ⚖ |
| B11.12 | Icons and class join | `lucide-react` `Download`, `Send`, `Loader2`, `Check`, `X`; `clsx` | Hugeicons `PrinterIcon`, `Link01Icon`, `Loading03Icon`, `Tick02Icon`, `Cancel01Icon`; `cn` (lint `ICON_SET`, `CLASS_JOIN`) | ⚖ |
| B11.13 | File shape | `invoice.tsx` 346, `badge.tsx` 403, `stateful.tsx` 237 lines | Split into one component per file and 150-line files (lint `max-lines`, `one-component-per-file`); `cn` from `lib/utils/cn` | ⚖ |
| B11.14 | Physical sides | `left-0`, `right-8`, `pr-*`, `text-left` | Logical `start-0`, `end-8`, `pe-*`, `text-start` (A15: not forced, no visual change in left-to-right). The touch-target centring keeps `left-1/2` with its translate | ✅ |
| B11.15 | Table semantics | Plain `<table>`, no caption | `sr-only` caption (`legsCaption`), `th scope="col"` (P03-S3, ROW-B5) | ⚖ |
| B11.16 | Status vocabulary | Badge variants have no info tone | `info` added to soft and solid on the info role, so `DUPLICATE` ("Paid twice") keeps its tone (MRK-B3, one vocabulary from `LEG_STATUS_MARKS`) | ⚖ |
| B11.27 | Stamp ink | `text-success/80` (3.7:1 on the light card at 18px bold) | Full state ink (`text-success`, and per status) with the `/70` edge kept; axe `color-contrast`, WCAG 1.4.3 (18px bold is under the large-text size). Measured clean in both themes | ⚖ |
| B11.17 | Long values | Party name `truncate` | Vendor address and note wrap in print; the note wraps on screen (ROW-B9: the full value stays available); the address keeps `truncate` on screen with the copy button | ⚖ |

**Owner row 63 additions and data mapping**

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B11.18 | Title | `Invoice {number}` h2, "Issued · Due" | h1 names the outcome (`RECEIPT_OUTCOMES`); subline "Invoice {reference} · Issued {time} · {network}" with `<time>` | ⏸ |
| B11.19 | Stamp | "PAID" only when paid, success ink | Shown for every status with its own word (`PAID`, `PART PAID`, `UNPAID`, `UNVERIFIED`, `EXPIRED`, `CANCELLED`) in that status's tone at the same `/70` edge (ink per B11.27); only PAID says paid | ⏸ |
| B11.20 | Status badge | Paid / Due / Overdue, pulse on overdue | `INVOICE_STATUS_MARKS` labels and tones; error tone keeps the pulse dot | ⏸ |
| B11.21 | Parties | From / Bill to | "Paid to" with the vendor address and the existing `CopyButton`; "Note" (or "No note"; "Unavailable" when the invoice read fails) | ⏸ |
| B11.22 | Line items | Description, Qty, Price, Amount | Paid with (amount, short mint), Status (karaui badge; FAILED solid), Transaction (short signature to Solscan on the invoice cluster, new-tab hint; full signature in print), Settled as. Below 640px one card per payment with labelled fields (`dl`) | ⏸ |
| B11.23 | Totals | Subtotal, Tax, Total, Amount due ticker | Bill, Rate, USDC target, Received, Overpaid (only when non-zero), Verified `<time>`, Left to pay (ticker). Width `w-52` to `w-64` so the UTC time fits | ⏸ |
| B11.24 | Notes slot | Free notes | The outcome sentence and the CoinGecko attribution (prints) | ⏸ |
| B11.25 | Actions | Download (prints), Send (stateful), Mark as paid (stateful) | Print (ghost, `window.print`), Copy link (stateful secondary: "Link copied", reverts after `COPY_FEEDBACK_MS`; failure "Retry" plus an assertive `copyFailed` announcement), and on OPEN / PARTIAL a primary `KarauiButtonLink` to the checkout ("Pay this bill" / "Pay the rest"). Not shown on other statuses | ⏸ |
| B11.26 | Not ported | `lib/touch.ts` helpers other than the touch target, `EASE_IN_OUT`, `EASE_DRAWER`, `SPRING_GLIDE`, `EASE_OUT_CSS` | Not used by any part of the item; left out rather than landed without a consumer | ⏸ |

### B12. P08 Profile and settings: ndeko settings-01

Owner rows 58, 60, 61 and 62: ndeko [settings-01](https://ui.ndekocode.dev/view/blocks/settings/settings-01/present) lands whole at `/dashboard/settings`, plus Password, Appearance and Session as tabs in its own style. Code copied by hand from `/r/settings-01.json` and its registry dependencies (2026-12-13). Kit: [patterns/settings-tabs.tsx](../components/patterns/settings-tabs.tsx), [patterns/settings-section.tsx](../components/patterns/settings-section.tsx), [patterns/settings-row.tsx](../components/patterns/settings-row.tsx), [patterns/unsaved-bar.tsx](../components/patterns/unsaved-bar.tsx), [patterns/segmented-choice.tsx](../components/patterns/segmented-choice.tsx); classes and motion in [ui/settings.ts](../lib/ui/settings.ts); page in [sections/settings-form.tsx](../components/sections/settings-form.tsx).

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B12.1 | Registry dependencies | `animated-size`, `avatar`, `button`, `icons`, `input`, `motion-word-roll`, `select`, `switch`, `textarea`, `theme`, `use-prefers-reduced-motion` | Reused `NdekoAnimatedSize`, `NdekoButton`, `NdekoInput`, `usePrefersReducedMotion`; ported `avatar` (with `mesh`, `seeded`), `select` (with `recipes`, `selected-mark`), `switch`, `textarea` and `motion-word-roll` as `ndeko-*` files on Base UI; `icons` are the same Hugeicons glyphs; the `theme` pieces used here land as utilities and tokens (`hairline-divide-y`, `ndeko-chip`, `ndeko-mesh`; `surface-raised` is the popover role, whose shadow token already holds its exact values) | ✅ |
| B12.2 | File shape | Five files: `index.tsx` (387 lines), `settings-kit.tsx` (867), `profile-fields.tsx`, `validation.ts`, `data.ts`; `word-roll.tsx` one file | Split into one component per file across `patterns/`, `features/`, `sections/` and `ui/`, logic and copy in `lib/settings/`, `lib/hooks/`, `lib/ui/` (`max-lines` 150 and `one-component-per-file` lint) | ⚖ |
| B12.3 | Page frame | `bg-background min-h-dvh`, column `max-w-4xl px-4 py-8 md:gap-8 md:px-6 md:py-10 gap-6`, unsaved bar docked `sticky bottom-0` | Column and bar classes as source. The frame fills the space it lives in, as the source fills its viewport: `flex-1` inside the dashboard `main`, which is now a flex column filling exactly the space under the header (owner row 73; `MainContent` takes a `className`, set only by the dashboard layout through `DASHBOARD_MAIN`, so public and auth pages are unchanged). Short pages no longer scroll by the header height and the bar docks at the viewport bottom | ⏸ |
| B12.4 | Title | `h1 text-2xl sm:text-3xl font-semibold` (24 → 30px), body face | `text-h2` (22 → 28px fluid, the project's type role, within 2px at 390 and 1440); the `h1` takes the display face from the base rule (precedent B9.11) | ⚖ |
| B12.5 | Page and row type | Line `text-[13px]`; row label `text-[13px] font-medium`; row line `text-xs`; section heading `h2 text-sm font-medium` | `text-sm` 13/20, `text-caption` 12/16, heading `text-base` 14/20 500 in the body face (the `h2` base rule would narrow it; the source is the body face, as B10.7) | ✅ |
| B12.6 | Surface radius | `rounded-xl` 14px | `rounded-card` 24px (shared card role, as B10.11) | ⚖ |
| B12.7 | Surface | `bg-card hairline-ring ring-border shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:bg-foreground/[0.03] hairline-divide-y divide-border` | Same classes; shadow is `--shadows-ndeko-card` (exact, lint bars a bracketed colour); `hairline-divide-y` ported as a utility on `--sizes-hairline` | ✅ |
| B12.8 | Section tabs | Base UI vertical tabs, rail `md:grid-cols-[11rem_minmax(0,42rem)]`, sticky `md:top-10`, phone row `-mx-4 overflow-x-auto`; tab `h-8 rounded-md px-2.5 text-[13px]`; indicator `bg-foreground/[0.06] rounded-md`, `duration-[250ms] ease-(--ease-in-out-strong)`; unsaved dot `bg-primary size-1.5` | Same structure and classes; radius `rounded-ndeko-md` 8px (exact); indicator on `--durations-normal` and `--timing-functions-in-out` (owner row 19) | ➖ |
| B12.8a | Open tab | Local state | `?tab=` with `profile`, `contact`, `region`, `password`, `appearance` or `session` drives the tab (owner row 74, FEEL-B13); unknown values fall back to Profile; switching rewrites the URL with `history.replaceState`, so there is no scroll jump and no server round trip; reload, back and shared links keep the tab ([hooks/use-settings-tab.ts](../lib/hooks/use-settings-tab.ts)); on phones the tab row scrolls itself (not the page) so a tab opened from the URL is in view | ⏸ |
| B12.9 | Focus rings | Tabs, panels, radios, switch, controls: 3px `ring/25` | 3px full `focus` (a 25% ring fails WCAG 1.4.11, as B10.25) | ⚖ |
| B12.10 | Touch targets | Tabs 32px, segmented radios 28px, select items 32px, switch 20 × 32px | 44px on coarse pointers (PRI-B11, as B10.26). The switch gets a 24px hit band on fine pointers (WCAG 2.5.8, its track is 20px) and 44 × 44px on coarse, through a `before:` layer, so its look is unchanged | ⚖ |
| B12.11 | Switch off track | `bg-foreground/15` (`/20` dark), about 1.4:1 | `bg-border-dark`: the track is the only sign of the control, so WCAG 1.4.11 applies (A14 settlement; same call as B5.65) | ⚖ |
| B12.12 | Switch thumb | `bg-white`, `shadow-[0_1px_2px_rgb(0_0_0/0.2),0_0_0_var(--hairline)_rgb(0_0_0/0.04)]`, press widens to 20px, 200ms `ease-out-strong` | `--colors-ndeko-thumb` (`oklch(1 0 0)`, exact) and `--shadows-ndeko-switch-thumb` (exact); press stretch kept; `--durations-normal` on the out curve (owner row 19) | ✅ |
| B12.13 | Text field, textarea, select trigger | `CONTROL_RECIPE`: `ring-foreground/12`, `h-8`, 8px radius, 16px text (13px from `md`) | The shared `NDEKO_CONTROL` (owner row 56: source edge on `ring-border`, A14); textarea adds `field-sizing-content max-h-[12lh] min-h-16 resize-none px-2.5 py-2 leading-normal` (exact) | ✅ |
| B12.14 | Select popup | `surface-raised rounded-xl p-1`, `min-w-(--anchor-width)`, `z-50`, scale 0.95 fade 150 / 100ms; items `h-8 rounded-md text-[13px] data-highlighted:bg-foreground/5`; `SelectedMark` (`chip-3d` on `--primary`); `ChevronsUpDown` 14px | `bg-popover shadow-popover` (exact values), `rounded-xl` 14px, `z-(--z-indices-popover-panel)` (50); overlay enter / exit durations (200 / 140ms, owner row 19), no scale under reduced motion; items as source with `rounded-ndeko-md`; `ndeko-chip` utility (exact `chip-3d` recipe, both themes) on `--colors-primary`; `UnfoldMoreIcon` (the glyph ndeko maps to) | ✅ |
| B12.15 | Avatar | `mesh-fill`: body `oklch(0.77 0.125 hue)`, three radial lights mixed with `oklch(0.98 0.05 95)`, `oklch(0.58 0.19 292)`, `oklch(0.82 0.14 18)`; hue and light set from an FNV hash of the seed; `ring-foreground/10`; image fade 200ms | `ndeko-mesh` utility reading `--lightness-ndeko-mesh`, `--chroma-ndeko-mesh` and `--colors-ndeko-mesh-key/-shade/-rim` (exact values, a signature effect carried as character; the brief's identity hues stay for merchant tiles and token icons); same hash, hues and lights in [ui/ndeko-mesh.ts](../lib/ui/ndeko-mesh.ts), seeded by the user id; fade on `--durations-normal` | ✅ |
| B12.16 | Unsaved bar | `surface-raised` pill `max-w-md py-1.5 pr-1.5 pl-4`, `role=region` "Unsaved changes", `role=status` line through `WordRoll`, ghost Discard, Save → Saving → Saved swap with spinner and tick, `AnimatedSize` width | Same structure; `bg-popover shadow-popover` (exact); `NdekoWordRoll` ported whole (B12.2) | ✅ |
| B12.17 | Motion timing | Enter 200ms / leave 140ms `[0.23,1,0.32,1]`; swap and sample 150ms `[0.2,0,0,1]`; thumb travel 200ms; word roll enter 280ms `[0.22,1,0.36,1]`, exit 200ms `easeIn`, fades 150 / 100ms, stagger 70 / 50ms; spring bounce 0 / 0.3s | `MOTION_DURATION` normal / fast / slow on `MOTION_EASE.out` / `.in` (owner row 19); spring exact (`NDEKO_SPRING`); the word-roll staggers are kept exact (its choreography, a signature effect) | ➖ |
| B12.18 | Motion variants | Swap scale 0.6 + blur 2px; bar y 12 scale 0.98; panel y 4 (not on first load); dot scale 0.4; error height; sample y ±4; reduced motion fades only | Same values in [ui/settings.ts](../lib/ui/settings.ts) | ✅ |
| B12.19 | Field descriptions | Row line not tied to its control; `aria-describedby` only on an error | Each text row's line (and the bio count with its line) is in the control's `aria-describedby`, error first (spec P08-S2 "the rule is the description"; WCAG 1.3.1) | ⚖ |
| B12.20 | Data | `INITIAL_PROFILE` constant; `useSettingsDraft` saves after an 800ms timer | Saved values from the signed-in user (`GET /api/users/me` through [settings/server.ts](../lib/settings/server.ts); dev sample in [data/settings.ts](../lib/data/settings.ts)) and the browser store. Save sends name, bio, email and phone through `useUpdateProfile` (`PATCH /api/users/{id}`) when one of them changed, then writes the rest to one store, [settings/local-prefs.ts](../lib/settings/local-prefs.ts) (owner row 61). Saved hold kept at 1100ms (`SAVED_HOLD_MS`) | ⏸ |
| B12.21 | Save errors | Field validation only | Plus the spec states: 409 puts "That email is already in use" on the email field; 403 and other failures replace the bar's count with the message (the slot the source made for "what blocks the save"); 401 says `SIGNED_OUT_MESSAGE` and goes to sign in with `next`, after saving the draft; every failure announced assertively | ⏸ |
| B12.22 | Photo | Object URL, gone on reload | Read as a data URL so it survives in the browser store (owner row 61); a full store shows "This browser couldn't keep the image" on the photo row | ⏸ |
| B12.23 | Copy | Tidewell Studio demo copy | AnyPay copy in [settings/constants.ts](../lib/settings/constants.ts), [settings/profile-copy.ts](../lib/settings/profile-copy.ts) and [settings/region.ts](../lib/settings/region.ts) (three files for `max-lines` 150). Labels, counts, unsaved and fix messages, photo errors, phone example, region options and time samples are the source's; lines that named teammates, tasks or invoices are rewritten for AnyPay. Title "Settings" and its line, since the page now spans six tabs. The email-changed line stays in place, reworded to what happens: "You sign in with the new address as soon as you save" (owner row 75; the backend sends no confirmation link) | ⏸ |
| B12.24 | Unset fields | Phone placeholder only | Spec addition: an unset phone or bio starts its line with "Not set." | ⏸ |
| B12.24a | Phone tab row scrollbar | `overflow-x-auto`, no visible scrollbar on phones (platform overlay scrollbar) | `no-scrollbar` added: the project's global `::-webkit-scrollbar` styles make an 8px bar render under the tabs, which the source does not show; keeps the source's look | ✅ |
| B12.24b | Busy Save pill | `data-disabled:opacity-100` | `data-disabled:opacity-100!`: `cn` (tailwind-merge alone) does not see `opacity-disabled` as an opacity class, so both survived and the pill read at 50% while Saving / Saved | ✅ |
| B12.24c | Select popup placement | `SelectPrimitive.Portal` to `body` | Portalled into the page `main` (`MAIN_CONTAINER` in [ui/main-container.ts](../lib/ui/main-container.ts), new optional `container` prop on `NdekoSelectContent`): axe `region` flagged the open listbox outside every landmark. Position, look and motion unchanged (measured in shots) | ✅ |

**Owner additions** (rows 60 and 62, in ndeko's tab and section style)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B12.25 | Password tab | Not in source | [sections/settings-password-panel.tsx](../components/sections/settings-password-panel.tsx): `LockIcon` tab, one ndeko section with three password text rows (`PASSWORD_FIELDS`, autocomplete current / new password, a hidden username field for password managers), the rule as each line, mismatch and length checked before sending, primary `sm` "Update password" with a spinner while sending, outcome line beside it. `useChangePassword`: the unpublished endpoint's 404 shows `PASSWORD_UNAVAILABLE`. Typed passwords light the tab's unsaved dot and the leave guard, and are never drafted | ⏸ |
| B12.26 | Appearance tab | Not in source | `Sun03Icon` tab, one section with a segmented row of `THEME_OPTIONS` through `useTheme`, applied at once (no unsaved bar) | ⏸ |
| B12.27 | Session tab | Not in source | `Logout01Icon` tab, one row with an outline `sm` "Log out" (`SIGN_OUT_LABEL`) through `useLogout`, "Logging out…" while pending, then home (spec P08-S4: P01); a failure says so in the row line; unsaved work asks first | ⏸ |
| B12.28 | Draft | Not in source | Owner row 60: the profile draft is written to the browser 400ms after an edit, per user, and restored on return with "Restored N unsaved changes" in the bar's message slot; cleared on save and discard | ⏸ |
| B12.29 | Leave guard | Not in source | Spec: `beforeunload` while anything is unsaved, and in-app links (and Log out) open the taut alert dialog with `DISCARD_DIALOG`; Discard clears the draft and continues (lint bars `window.confirm`) | ⏸ |
| B12.30 | Loading and error | Not in source | `loading.tsx` skeleton in the page's geometry (title, six tabs, five rows); `error.tsx` in ndeko's empty-view look with `LOAD_FAILED_TITLE` / `LOAD_FAILED_BODY` and Try again | ⏸ |

### B13. P09 Users: devl admin-users + hyperblur pagination (owner rows 64–66)

Owner rows 64–66: devl [admin-users](https://devl.dev/screens/admin-users) lands whole as the console, hyperblur [pagination](https://hyperblur.dev/effects/pagination) pages it. Code copied by hand from `https://devl.dev/r/admin-users.json` and `https://hyperblur.dev/r/pagination.json`; devl's coss registry dependencies are not installed (ledger ban). `avatar` and `table` come from shadcn base-vega (`/r/styles/base-vega/{avatar,table}.json`), staged by hand because the style's `cn` dependency is rejected (`docs/stack.md`). Headless comparison against the demos is pending (dev server was down at build time).

Files: [(list)/page.tsx](../app/%28dashboard%29/dashboard/%28admin%29/users/%28list%29/page.tsx) with its `loading.tsx` and `error.tsx` (moved into the `(list)` group 2026-12-15, owner rows 101–102, so the list skeleton no longer wraps P10; URLs unchanged), [users-title.tsx](../components/sections/users-title.tsx), [users-stats.tsx](../components/sections/users-stats.tsx), [users-region.tsx](../components/sections/users-region.tsx), [users-console.tsx](../components/sections/users-console.tsx), [users-controls.tsx](../components/sections/users-controls.tsx), [users-list.tsx](../components/sections/users-list.tsx), [users-table.tsx](../components/sections/users-table.tsx), [users-pager.tsx](../components/sections/users-pager.tsx), [users-bottom-bar.tsx](../components/sections/users-bottom-bar.tsx), `components/features/user-*.tsx` and `users-*.tsx`, [patterns/pagination.tsx](../components/patterns/pagination.tsx), [ui/avatar.tsx](../components/ui/avatar.tsx), [ui/table.tsx](../components/ui/table.tsx), [ui/admin-users.ts](../lib/ui/admin-users.ts), [ui/pagination.ts](../lib/ui/pagination.ts)

**devl admin-users**

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B13.1 | Registry dependencies | coss `avatar`, `button`, `checkbox`, `input-group`, `menu`, `table`; `lucide-react`; `motion` | coss banned (source ledger): taut `Button`, cubby `Checkbox`, project `DropdownMenu`, taut `Input` (owner instruction); base-vega `Avatar`, `Table` on Base UI; Hugeicons free (lint `ICON_SET`); `motion` kept | ⚖ |
| B13.2 | Frame | 760px demo box: org sidebar (`@5xl`), mobile header with nav drawer, internal scroll | Dropped for the dashboard chrome (B3): a page inside the shell adds no second nav. The page flows in the window; the console keeps devl's `@container` and its inner padding (`px-4 pt-5 pb-28 @3xl:px-6 @3xl:pt-6`, `gap-5`). devl's mobile header Invite icon moves into the title row below `@5xl` so the action survives (Responsive: dropping never drops an action) | ⏸ |
| B13.3 | Overlays and bar positions | `absolute` inside the box | Drawer, dialogs and scrims portal to the viewport; bulk bar and toast are `fixed bottom-4` (the box no longer exists) | ⚖ |
| B13.4 | Data | `defaultUsers` (13, five roles), local state | `GET /api/users` + `/api/users/count` through [dashboard/users.ts](../lib/dashboard/users.ts); 143 sample users in [data/users.ts](../lib/data/users.ts) when samples are on and the backend fails. Filters, search, tab, sort and page live in the URL (FEEL-B13, CON-B3); the open drawer is `?user=` via `history.pushState` | ⏸ |
| B13.5 | Roles | owner, admin, member, viewer, billing | ADMIN → devl Admin pill, USER → devl Member pill (owner row 64). Owner, viewer and billing pills have no backend role to carry and do not land; the "owner can't be changed" guard becomes the self-guard on the signed-in admin | ⏸ |
| B13.6 | Statuses | active, invited, suspended | ACTIVE, PENDING ("Pending", devl's invited semantics: info dot, "Sent {date}", resend/revoke), SUSPENDED | ⏸ |
| B13.7 | Fields the API lacks | `twoFactor`, `teams`, `location`, activity, devices, invite expiry | Mock through the loader ([data/user-extras.ts](../lib/data/user-extras.ts), hashed per user id) so nothing is stripped. Teams was not in owner row 64's list; kept on mock rather than stripped (owner to confirm). Live mode: 2FA filter and coverage use mock values over the fetched users only | ❌ owner call |
| B13.8 | Stat band | Seats (used of seats, 15 segments, warn > 90%), Pending invites, Two-factor coverage | Admins `{admins} of {total}` with devl's 15-segment bar and its > 90% warn rule, corner `{members} members`; Pending (status=PENDING count); 2FA (mock). Tiles 2 and 3 are links that set the URL instead of buttons that set state (FEEL-B13). Four counts as owner row 64; tab counts derive Active = total − pending − suspended | ⏸ |
| B13.9 | Avatar tones | 7 hue pairs `X-500/16` on `X-800` | `identityTile(email)` from [ui/identity.ts](../lib/ui/identity.ts): same job (hashed identity tile behind initials, brief identity hues), owner row 64 | ⏸ |
| B13.10 | Role pill colours | Admin `sky-500/10` / `sky-700`; Member `bg-muted text-foreground/80` | Admin `primary-light` / `primary-dark` (nearest role: the blue family); Member unchanged on its aliases | ⚖ |
| B13.11 | Status and 2FA colours | `success`, `info-foreground`, `destructive-foreground`, `warning-foreground`, `success-foreground` (coss coloured text) | `success`, `info`, `error`, `warning` text roles (in the project `*-foreground` aliases are `text-inverse`, A19) | ⚖ |
| B13.12 | Neutral washes | `bg-accent` hover, `bg-accent/60` selected, `bg-accent/40` stat hover | `wash-hover`, `wash-active`, `wash-hover` (brief: incoming `bg-accent` hover → `wash-hover`; coss accent is the neutral, not our blue) | ⚖ |
| B13.13 | Primary surfaces | coss `primary` (near black): bulk bar, toast, Invite button, seat bar | Project `primary` (blue) by role mapping; bar focus ring `primary-foreground/40` → solid `text-inverse` (brief: an inset ring on a solid fill uses text-inverse; WCAG 1.4.11) | ⚖ |
| B13.14 | Card radius | `rounded-xl` (stat band, table card, facts, devices) | `rounded-card` 24px (shared card role, as B10.11) | ⚖ |
| B13.15 | Dialog radius | Invite and confirm `rounded-2xl` 16px | `rounded-dialog` 24px (shared overlay tier) | ⚖ |
| B13.16 | Scrims | `bg-black/24` drawer, `bg-black/32` dialogs | `bg-overlay` (TOK-B6 neutral temperature, LST-B9) | ⚖ |
| B13.17 | Shadows | `shadow-lg/15` (`/40` dark) bar, `shadow-lg/10` drawer and dialog, `shadow-xs/5` tab pill | `--shadows-devl-bar`, `--shadows-devl-panel`, `--shadows-devl-tab` holding Tailwind's exact geometry and alphas (lint bars bracketed colour) | ✅ |
| B13.18 | Type | `text-xs` 12/16, `text-sm` 14/20, `text-lg` 18/28, `text-xl` 20/28, `text-base` 16/24, badge `text-[10px]` | `text-caption`, `text-base`, `text-h4` (18/24, 4px tighter line), `text-h3`, `text-lg`; badge `text-micro` 11px with `tracking-normal` (lint bars an arbitrary size; within range) | ⚖ |
| B13.19 | Control sizes | coss Button default 32px (36 mobile), `sm` 28, `icon-sm` 28, `xs` 24; InputGroup 32 | taut `sm` 36px, `xs` 32px, `icon-xs` 32px, `icon-sm` 36px; search `Input size="sm"` 36px (shared control heights per step) | ⚖ |
| B13.20 | Table | coss `Table` (cells `p-2.5`, row hover 2% black, selected 4%) | base-vega `Table` (cells `p-2`, `hover:bg-muted/50`, selected `bg-muted`), owner instruction; text `text-sm` → `text-base` (14px, A16). Table gets an `sr-only` caption, `scope="col"` and `aria-sort` on the two sortable headers (PAT-B1, WCAG 1.3.1) | ⚖ |
| B13.21 | Motion | springs 520/46 and drawer 420/42; tweens 0.15–0.22s on `[0.23,1,0.32,1]` | Springs exact (`DEVL_SPRING`, `DEVL_DRAWER_SPRING`); tweens on `MOTION_DURATION` / `MOTION_EASE.out` (owner row 19) | ➖ |
| B13.22 | Drawer | Hand-rolled `role="dialog"` `aria-modal`, focus moved to the panel, no trap | Base UI `Drawer` (focus trap, Escape, focus return, `swipeDirection="right"`) with devl's motion through `render` (owner row 64, APG dialog). Adds "Open full profile" to `userRoute(id)` (P10) beside close | ⚖ |
| B13.23 | Remove confirm | Hand-rolled alertdialog, Cancel focused | Project taut `AlertDialog` ([ui/alert-dialog.tsx](../components/ui/alert-dialog.tsx), owner row 64), initial focus on Cancel, devl's consequence-first copy adapted ("Bills and payments they made stay put") | ⏸ |
| B13.24 | Invite dialog | Email chips, seat count, three role cards, "Send invite" | Create user (owner row 65): devl's dialog, field box and role cards (`role="radiogroup"`, now with arrow keys and roving tab stop, APG radio group); fields name, email, password, phone from `REGISTER_FIELDS`, validated by `createUserFormSchema` and wired to `useCreateUser`; 409 lands on the email field. `patterns/text-field` and `password-field` are bound to the auth card context, so the fields are devl's box on Base UI `Field` (errors linked). Seat line becomes a role note. Base UI `Dialog` gives the focus trap | ⏸ |
| B13.25 | Status tabs | `role="tablist"` buttons, Tab key only | Same look and sliding pill; roving tabindex with Arrow, Home and End (APG tabs, WCAG 4.1.2) | ⚖ |
| B13.26 | Toast | Bar pill with `role="status"` mounted on show | Same pill; announced through a persistent `sr-only` `role="status"` region (WCAG 4.1.3: a live region must exist before its text changes). Failures use the same pill on `error`. A second polite region announces "{n} users found. Page x of y" | ⚖ |
| B13.27 | Empty states | devl icon square, title, hint, "Show everyone" | Project `patterns/empty-state` (owner instruction) with devl's copy, plus "No users yet" and past-the-end "Back to the first page" (P09 spec) | ⏸ |
| B13.28 | Missing-value dash | "—" for invited 2FA and missing location | "Not set" (lint bans em dashes in visible copy; PAT-B1 marks unknowns) | ⚖ |
| B13.29 | Resend invite | Toast "Invite resent to …" | No backend endpoint; the toast states the fact "Invite emails aren't set up yet. Nothing was sent." (brief copy voice: verified facts) | ❌ owner call |
| B13.30 | Mutations | Local state | Role and status changes are optimistic (`useOptimistic`) through `updateUsers` and roll back on failure; remove waits for `removeUsers` (irreversible, FEEL-B2). Both revalidate the users route and refuse the signed-in admin | ⏸ |
| B13.31 | Touch targets | 32px controls, 28px chips and tabs | 44px on coarse pointers for tabs, chips, bar buttons and sort headers (PRI-B11, owner row 30) | ⚖ |

**hyperblur pagination**

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B13.40 | Styles | A CSS string in a `<style>` tag | Tailwind class maps in [ui/pagination.ts](../lib/ui/pagination.ts) (precedent B7, transaction-list) | ⚖ |
| B13.41 | Colours (dark-only hex) | accent `#2f7bff`; text `#ededed`; button `#a1a1a1`; current `#fff`; hover `rgba(255,255,255,.07)`; nav edge `#262626` → `#333333` hover; nav fill `#111111` → `#171717` hover; gap `#6b6b6b`; compact text and chevron `#8f8f8f`; select edge, fill and hover as the nav | `primary`; `text`; `text-muted`; `text-inverse`; `wash-hover`; `border` → `border-dark` (the source's own hover step on its role, not a forced A14 edge); `background-alt` → `background-muted`; `text-muted` (lowest text step); `text-muted`. Both themes now | ⚖ |
| B13.42 | Pages | `<button>`s calling `onPageChange` | Next `Link`s to `?offset=&limit=` with `aria-current="page"` (FEEL-B13, owner instruction); a disabled prev/next is a link with no `href` and `aria-disabled`; the compact `<select>` pushes the URL. Arrow, Home and End roving kept over the links | ⚖ |
| B13.43 | Sizes | md 34px / 13px; sm 28 / 12; lg 40 / 14 | `control-md` 36 / `text-sm` 13; `control-sm` 32 / caption 12; `control-lg` 44 / base 14 (shared control heights); 44px on coarse pointers. Radius `0.3h` and padding `0.28h` keep the source's ratios | ⚖ |
| B13.44 | Indicator | `0.38s cubic-bezier(0.34,1.25,0.64,1)`, shadow `0 4px 14px` accent 38% | `--timing-functions-hb-pagination` exact on `--durations-slow` 320ms (owner row 19); `--shadows-hb-pagination` exact on `primary` | ➖ |
| B13.45 | Gap tracking | `letter-spacing: 0.1em` | `--letter-spacings-hb-gap` 0.1em (lint bars an arbitrary tracking) | ✅ |
| B13.46 | Focus | 2px accent outline, offset 2 | The project's root `:focus-visible` (same shape) | ⚖ |
| B13.47 | Measurement | `useLayoutEffect` + ResizeObserver + window resize | Same; the measure runs from effects through `useEffectEvent`, never during render | ✅ |
| B13.48 | Range text | None (compact shows "of {pages}") | No "21–40 of 143" added: hyperblur has no slot for it | ✅ |
| B13.49 | Variant by width | Prop | Full from `@xl`, compact below (owner instruction: compact with page select for phones) | ⏸ |

### B14. P11 Sign-up stats: devl metric-card (owner rows 70–72)

Source: devl [metric-card](https://devl.dev/components/metric-card) registry item (`/r/metric-card.json`, one 530-line file; registry dependencies `utils` and coss `tabs`), copied by hand 2026-12-13. Compared headless at 1440 against [/preview/metric-card](https://devl.dev/preview/metric-card) in both themes with `getComputedStyle`: card 480px / 20px padding / 1px edge / `0 1px 2px` 5% shadow; tab list 34px, 2px padding, 10px radius; tabs 30px, 8px inset, 12px 500, 8px radius; indicator 8px with `0 1px 3px` + `0 1px 2px -1px` at 5%; legend pills 28px, 10px inset, 12px; chip 2px 6px, 12px; headline 30px 600 −0.75px; axis 10px. Landed: [ui/devl-roll.tsx](../components/ui/devl-roll.tsx) (logic [ui/devl-roll.ts](../lib/ui/devl-roll.ts)), [sections/signup-metric-card.tsx](../components/sections/signup-metric-card.tsx), [sections/signup-stats.tsx](../components/sections/signup-stats.tsx), [features/metric-card-head.tsx](../components/features/metric-card-head.tsx), [features/metric-period-switch.tsx](../components/features/metric-period-switch.tsx), [features/metric-card-plot.tsx](../components/features/metric-card-plot.tsx), [features/metric-card-lines.tsx](../components/features/metric-card-lines.tsx), [features/metric-card-tip.tsx](../components/features/metric-card-tip.tsx), [features/metric-card-legend.tsx](../components/features/metric-card-legend.tsx), [features/metric-card-table.tsx](../components/features/metric-card-table.tsx), [features/metric-card-skeleton.tsx](../components/features/metric-card-skeleton.tsx); classes and motion in [ui/metric-card.ts](../lib/ui/metric-card.ts); geometry in [stats/chart.ts](../lib/stats/chart.ts); state in [hooks/use-metric-card.ts](../lib/hooks/use-metric-card.ts), [hooks/use-stats-period.ts](../lib/hooks/use-stats-period.ts), [hooks/use-element-width.ts](../lib/hooks/use-element-width.ts); data through [dashboard/stats.ts](../lib/dashboard/stats.ts) and [data/signups.ts](../lib/data/signups.ts); page [stats/page.tsx](../app/%28dashboard%29/dashboard/%28admin%29/stats/page.tsx). Shots in `/tmp/p11/`.

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B14.1 | File shape | One file: `Face`, `Wheel`, `Roll`, `MetricCard`, `sampleCurve`, `mulberry`, `makeRange`, `niceStep` | Split one component per file across `ui/`, `features/`, `sections/`, pure math and copy in `lib/` (`max-lines` 150, `one-component-per-file`, `lib/` has no JSX). `Roll` keeps `Face` and `Wheel` as its compound parts `DevlRollFace`, `DevlRollWheel` | ⚖ |
| B14.2 | Period switch | coss `Tabs` (`TabsList aria-label="Range"`, `TabsTab px-2 text-xs tabular-nums text-muted-foreground`) | coss is banned (`docs/source-ledger.md`), so the project's Base UI RadioGroup [ui/segmented-control.tsx](../components/ui/segmented-control.tsx) carries it, dressed in coss's look: list `rounded-lg bg-muted p-0.5` (10px, measured), items `h-8.5 sm:h-7.5 px-2 text-caption font-medium`, 8px radius (`rounded-ndeko-md`), indicator `bg-background` with `--shadows-devl-indicator` (exact), dark `bg-foreground/8` (devl's dark `input` is white at 8%; the project's `input` role is the control edge, so the value lands on the text role at the same alpha). The primitive gains an additive `indicatorClassName` prop for this. A radio group, not tabs, because nothing is a tab panel (APG radio group); each radio's name is "7D (Last 7 days)" so the visible label stays inside it (WCAG 2.5.3). Period lives in the URL (`?period=day|month|year`, unknown → day) and switches inside `startTransition` (owner row 70) | ⚖ |
| B14.3 | `Roll` | Wheel of ten faces on a motion value, spring 280 / 34, `mask-image` 20%–80% fade, `1.15em` cell, places keyed from the right, `sr-only` text | Exact: spring in `DEVL_ROLL_SPRING`, mask as `--masks-devl-roll`, cell as `--line-heights-devl-roll` 1.15em (lint bars an arbitrary leading). Reduced motion from the project hook (same behaviour as `useReducedMotion`) | ✅ |
| B14.4 | Ranges | 7D / 30D / 90D / 12M, demo data from `mulberry` | 7D / 12M / 5Y for day / month / year (owner row 70, spec P11-S1), 7 / 12 / 5 UTC buckets from `GET /api/stats/users/series` | ⏸ |
| B14.5 | Series | Organic / Paid / Referral demo values | The real total per bucket drives the headline; the split by source is not published, so [data/signups.ts](../lib/data/signups.ts) splits each real total into three whole parts that add back up, through the server loader. "Split by source is sample data." under the legend (dataviz: a simulated figure says so in the figure) | ⏸ |
| B14.6 | Headline and change | Headline = visible total at the focused point; change = vs the first point of the range; caption = range name, or "{point} vs {first}" while scrubbing | Headline as source. Change = vs the bucket before (owner: change vs the previous period, read with `date=` for the previous period and for the bucket before the first point); caption "Today vs yesterday" / "This month vs last month" / "This year vs last year", or "{point} vs {previous}" while scrubbing | ⏸ |
| B14.7 | Card | `max-w-[480px] rounded-2xl border bg-card p-5 shadow-xs/5` | `--sizes-devl-metric-card` 30rem, `rounded-card` 24px (shared card role; source 18px, as B10.11), edge in B14.17, `--shadows-devl-card` (exact) | ⚖ |
| B14.8 | Type | Title `text-sm` 14px; headline `text-3xl` 30px 600 tight; meta `text-xs`; axis `text-[10px]`; tooltip and legend `text-xs` | `text-base` 14/20 (exact); headline `text-h2` (28px at desktop, 22px at 390: the project's nearest type role); `text-caption` 12/16 (exact); axis `text-micro` at weight 400 and normal tracking, 11px (lint bars an arbitrary size; within range). Plex Sans for Inter (project face) | ⚖ |
| B14.9 | Title element | `<span>` | `<h1>` in the same look (body face, 400, `[font-variation-settings:normal]`): the page needs one heading and the card title is it (WCAG 1.3.1, 2.4.6) | ⚖ |
| B14.10 | Headline statement | Roll's `sr-only` number alone | One `sr-only` statement "47 sign-ups on Dec 13, 2026, down 4.1% vs Dec 12." and the visual headline and chip `aria-hidden` (spec P11-S2: the number and its period are one statement; WCAG 1.3.1) | ⚖ |
| B14.11 | Colours | `--color-chart-1..5`, `success/10` + `success-foreground`, `destructive/10` + `destructive-foreground`, `muted-foreground`, `border`, `popover`, `card`, `foreground/25`, legend hover `accent` | New `--colors-chart-1..3` (teal 190, orange 48, purple 315; validated with the dataviz six-checks script in both themes, all-pairs, recorded in [brief.md](brief.md)); `success/10` + `text-success`, `error/10` + `text-error`; legend hover `wash-hover` (brief: incoming `accent` hover); the rest on the same roles. Only three slots: the card plots three series | ⚖ |
| B14.12 | Grid and crosshair | Dashed grid `2 4` (solid baseline), dashed crosshair `3 3` | Same, exactly as devl draws them; the dataviz skill's solid-hairline rule does not apply here (owner row 78) | ⏸ |
| B14.13 | Width state | `useState(420)` then ResizeObserver | `null` until measured in a layout effect, the plot's 168px reserved by `--sizes-devl-metric-plot`, so no layout shift and no hydration mismatch (CLS measured 0.000 at 390 and 1440) | ⚖ |
| B14.14 | Motion timing | Spring 260 / 30; line draw 0.6s `[0.23,1,0.32,1]`; caption 0.15s; crosshair fade 0.12s; tip exit 0.1s; tip translate `duration-200 ease-out`; legend `duration-150`; dot spring 0.25s bounce 0 | Springs exact (`METRIC_SPRING`, `METRIC_DOT_SPRING`); draw on `MOTION_DURATION.slower` and the out curve; caption, fades, exit and legend on `fast`; translate on `--durations-normal` (lint bars literal durations; owner row 19) | ➖ |
| B14.15 | Touch targets | Legend pills 28px, tabs 30px | 44px on coarse pointers (PRI-B11, as B10.26) | ⚖ |
| B14.16 | Icons | lucide `ArrowUpRightIcon`, `ArrowDownRightIcon` `size-3` | Hugeicons `ArrowUpRight01Icon`, `ArrowDownRight01Icon` at stroke 2 (lint bars lucide) | ⚖ |
| B14.17 | Borders | Bare `border` and `stroke-border`: devl's `--border` is black 8% light, white 6% dark (measured live) | `COSS_ALPHA_EDGE` ([ui/edges.ts](../lib/ui/edges.ts)): `border-foreground/8`, `dark:border-foreground/6` on card, pills, tooltip and table rows, the same on the grid stroke (was `border-border` and `stroke-border`; owner rows 76–77). A bare `border` would render in `currentColor` here, so the colour is always named. Measured at 2x both themes | ✅ |
| B14.23 | Hidden-series pill | `opacity-50` on the whole pill (label included) | The dimmed look stays on the swatch (50% opacity, scale 0.5 as source) and the edge (half the source edge: `border-foreground/4`, `dark:border-foreground/3`); the label keeps full `foreground`, so it reads at 4.5:1 or more in both themes (owner row 79; WCAG 1.4.3) | ⚖ |

**Owner and spec additions** (rows 70–72, spec P11, dataviz)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B14.18 | Show as table | Not in source | A legend-style pill "Show as table" (`aria-pressed`, pushed to the row's end) swaps the plot for a table in the card: bucket, the three sources with their swatch, Total; `sr-only` caption "Sign-ups per month, last 12 months (UTC)" (owner row 70; dataviz table twin; spec P11-S3) | ⏸ |
| B14.19 | Trend summary | Not in source | The plot is described by an `sr-only` summary ("From Dec 7, 2026 to Dec 13, 2026, sign-ups went from 44 to 47. Highest: …") (spec P11-S3; WCAG 1.1.1) | ⚖ |
| B14.20 | All zero | Not in source | An all-zero series draws devl's flat lines and states "No sign-ups in the last 7 days." over the plot (spec P11-S3); 0 is a value, never an empty state | ⏸ |
| B14.21 | Switching | Local state, instant | Previous data stays while the next period loads; the plot dims to 60% and the card is `aria-busy` (owner row 70; dataviz "refetch keeps the frame") | ⏸ |
| B14.22 | Loading and errors | Not in source | `loading.tsx` and the Suspense fallback mirror the card (title, headline, chip, tabs, 168px plot, four pills, note); 403 → not found (P12); backend unreachable → `error.tsx` with the users region error (P13). Local dev with `samplesOn()` reads samples when the backend fails | ⏸ |
| B13.32 | Suspended avatar | `opacity-80 grayscale` | `grayscale` only: the 80% opacity drops the initials under 4.5:1 in light (axe `color-contrast`, WCAG 1.4.3) | ⚖ |
| B13.33 | Edges | Bare `border` on coss's alpha edge (black 8%, white 6%); `--input` for the field box and role-card dot | `COSS_ALPHA_EDGE` values (`border-foreground/8 dark:border-foreground/6`) on every devl edge, divider and table row; field box and dot `foreground/10`, dark `/8` (the light `/10` is unverified against coss's `--input`). The project has no base border colour, so a bare `border` would draw in currentColor | ✅ |
| B13.34 | Tab pill, dark | `dark:bg-input` (white 8%) | `dark:bg-foreground/8` (the project `input` alias is `border-dark`, a line role) | ✅ |

### B15. P04 Wallet preview: hyperblur dashboard-crypto, karaui wallet-card and agent-progress (owner rows 80–86, 91–94, 106–107)

Sources: hyperblur [dashboard-crypto](https://hyperblur.dev/effects/dashboard-crypto) (`/r/dashboard-crypto.json`, one 1,159-line file, no dependencies), karaui [wallet-card](https://karaui.kamisama-v0.my.id/components/blocks/wallet-card) (`/r/wallet-card.json`, 21 files) and karaui agent-progress (`/r/agent-progress.json`), copied by hand 2026-12-13 (the shadcn CLI would land them under `components/motion/` and `registry/`, with lucide and clsx, all of which lint bars). Landed: page [preview/page.tsx](../app/%28public%29/preview/page.tsx); sections [preview-view](../components/sections/preview-view.tsx), [preview-wallet-card](../components/sections/preview-wallet-card.tsx), [preview-dashboard](../components/sections/preview-dashboard.tsx), [preview-balance-card](../components/sections/preview-balance-card.tsx), [preview-allocation-card](../components/sections/preview-allocation-card.tsx), [preview-chart-card](../components/sections/preview-chart-card.tsx), [preview-activity-card](../components/sections/preview-activity-card.tsx), [preview-holdings-card](../components/sections/preview-holdings-card.tsx), [preview-plan-trial](../components/sections/preview-plan-trial.tsx), [preview-scan-state](../components/sections/preview-scan-state.tsx); features `hb-*` (rail, header, ticker, change pill, spark, coin, donut, candles, candle tip, feed row, stat, sort header, holdings head, holding row, holding detail, safety cell), `karaui-*` (account switcher, account list, account avatar, search morph, search results, copy button, balance delta, wallet actions), [agent-progress](../components/features/agent-progress.tsx); primitive [ui/karaui-swap-icon.tsx](../components/ui/karaui-swap-icon.tsx); classes [ui/hb-crypto.ts](../lib/ui/hb-crypto.ts), [ui/hb-crypto-data.ts](../lib/ui/hb-crypto-data.ts), [ui/hb-crypto-table.ts](../lib/ui/hb-crypto-table.ts), [ui/hb-crypto-icons.ts](../lib/ui/hb-crypto-icons.ts), [ui/karaui-wallet.ts](../lib/ui/karaui-wallet.ts), [ui/agent-progress.ts](../lib/ui/agent-progress.ts); logic in `lib/preview/`; data in [data/preview.ts](../lib/data/preview.ts) and [data/preview-history.ts](../lib/data/preview-history.ts).

**Retokens (hyperblur)**

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B15.1 | Colour roles | Dark only: surface `#07090b`, text `#ececec`, greys `#868a90` `#7c8086` `#6c7076` `#a3a7ad` `#b9bdc2` `#d6d9dd`, accent `--a` `#f5b544` with ink `#120d02`, up `#34d399`, down `#f87171`, six holding colours | `background`, `foreground`; greys to `muted-foreground` and `text-secondary`; accent to `primary` with `primary-foreground` (brief: action and selection are the blue family); up and down to `success` and `error`, their tints at the source alphas (`/12`, `/22`); holding colours to `identity-1…8` by rank (`IDENTITY_COUNT`), so the light theme exists | ⚖ |
| B15.2 | Alpha edges and washes | `rgba(255,255,255,a)` on borders, dividers, grid, tracks, hovers | Exact alphas on the foreground alias (`border-foreground/6`, `/7`, `/8`, `/5`, `stroke-foreground/5`, `bg-foreground/3`, `/5`, `/7`, `/22`), as `COSS_ALPHA_EDGE`; every border names its colour. Root edge `#202326` (solid) on `border-border` | ✅ |
| B15.3 | `#6c7076` text | 3.9:1 on `#07090b` (axes, sublines, symbols, table heads) | `muted-foreground`, 4.5:1 or more in both themes (WCAG 1.4.3, ROW-B7) | ⚖ |
| B15.4 | Character | Root radial glows, card gradient, logo conic, shadows (logo, CTA, card inset, coin ring, tooltip), ticker mask, row-on bar, hover and hot brightness, dim opacity | Exact-value tokens `--gradients-hb-crypto*`, `--shadows-hb-crypto-*`, `--masks-hb-crypto-tick`, `--brightness-hb-crypto-*`, `--opacities-hb-crypto-dim`, glows and edges drawn from `primary`, `success` and `text` | ✅ |
| B15.5 | Shared roles | Root 18px, cards 16px; stats 12px, logo 11px, tooltip 10px, legend 7px; 13px body, 12.5/11.5/11px small type, 40px total, 20px title, 19/18px figures | Card role `rounded-card` 24px (as B10.11, B14.7); `rounded-cubby-lg` 12px, `rounded-lg` 10px, `rounded-md` 6px (in range); `text-sm` 13px (exact), `text-caption` 12px and `text-micro` 11px (in range), `text-h1` (40px at 1440, about 28px at 390 against the source's 30px under 480), `text-h3` 20px, `text-h4` 18px | ⚖ |
| B15.6 | Motion | `.6s` rise, `1.1s` wipe, `.5s` grow, `1s` arc, `.9s` bar, `.15s` hovers, 70ms stagger; curves `(.2,.7,.2,1)` and `(.3,.7,.2,1)`; marquee 38s | Durations on `--durations-slower`, `fast` and `stagger` (owner row 19); both curves kept exact as `--timing-functions-hb-crypto*`; marquee 38s kept as `--durations-hb-crypto-marquee` (ambient); reduced motion stops every animation and transition, as the source | ➖ |
| B15.7 | Type face | `ui-monospace` for figures | Plex Mono (`font-mono`) with tabular figures and the source's −0.01em (`--letter-spacings-hb-crypto-num`) | ⚖ |
| B15.8 | Focus | `outline: 2px solid var(--a)` | The project's root `:focus-visible` | ⚖ |

**Hard-rule changes (hyperblur)**

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B15.9 | File shape | One file with an inline `<style>`, `Ico` SVG paths, helpers | Split one component per file (150-line limit), classes in `lib/ui`, maths in `lib/preview/chart.ts`, keyframes in `globals.css` (`hb-crypto-*`) | ⚖ |
| B15.10 | Icons | Inline stroke paths | Hugeicons at stroke 1.8: Home01, Wallet01, ChartLineData01, ArrowDataTransferHorizontal, Layers01, SecurityCheck, Notification03, Search01, View/ViewOffSlash, ArrowUpRight01/ArrowDownRight01, PlusSign, Sent, Download01, ArrowUpDown/ArrowDown01/ArrowUp01 (lint `ICON_SET`) | ⚖ |
| B15.11 | Logo and user avatar | Hexagon glyph; "Kenji Watanabe" initials on a violet-cyan gradient | The project `Mark` glyph on the logo tile; the avatar is the scanned address on `identityTile(address)`, named "Previewed wallet …" | ⚖ |
| B15.12 | Holdings table | Sortable, default sort by value; columns Asset, Price, 24h, Holdings, Value, Allocation, 7 days | Server order is the default (owner row 84; V-BR1 amended in `generated/design-os/` phases 1, 3, 5, 6 C31 and 9 Q075, owner row 91: P02 is still never re-sorted); clicking a header sorts descending, then ascending, then back to server order. Safety column added after the token (spec P04-S2) with `TokenSafetyMark`, state words and per-token Check or Retry; `sr-only` caption `PREVIEW_COPY.caption` plus "Read only" | ⏸ |
| B15.13 | Balance hidden at 760 | `.hb-yd1-hide-sm` drops Holdings and 7 days | Kept; selecting a row opens a detail row under it with balance, value, price, share, mint and `SafetyDetail` from P02, so the hidden data stays reachable on phones (pagecraft Responsive) | ⚖ |
| B15.14 | Prices under $1 | Four decimals (`$0.0000` for a memecoin) | Four significant digits under $1 (`$0.00002341`): the source format shows zero for most Solana long-tail tokens | ⚖ |
| B15.15 | Ticker pause | Pauses on hover only | Also pauses while focused (`tabIndex` 0, `group-focus-within`), so keyboard users can stop it (WCAG 2.2.2) | ⚖ |
| B15.16 | Allocation | One slice per asset (six in the demo) | The seven largest plus "Other" (eight identity hues; real wallets hold dozens) | ⚖ |
| B15.17 | Chart axes | Local fake clock | Real candle times, formatted in UTC so server and client render the same text (hydration); the tooltip says UTC | ⚖ |
| B15.18 | Change pill name | Arrow icon and figure | Adds an `sr-only` "up"/"down" so the direction is not colour and icon alone (MRK-B1) | ⚖ |

**Data mapping (owner rows 83, 85)**

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B15.19 | Ticker | Holdings plus four invented symbols, seeded walks | Holdings plus SOL, USDC, JUP and BONK when not held (`TICKER_REFERENCE_MINTS`), live price, 24h move and 7-day closes from `GET /api/tokens/{mint}/history` | ⏸ |
| B15.20 | Candles | Seeded candles, 48×30m / 42×4h / 30×daily / 52×weekly | The free CoinGecko coin-by-contract `market_chart` price series through the backend (owner row 94; works on a demo key), one call per range (`days` 1, 7, 30, 365), bucketed into the same candle sizes (weeks from Monday 00:00 UTC): open and close are the bucket's first and last price, high and low its extremes; volume is the mean rolling 24h volume scaled to the bucket width (exact for days and weeks, an estimate under a day, so the 24H and 7D ranges show "Volume estimated from the 24-hour total" under the chart in a polite live region, owner row 106); same DTO, contract unchanged | ⏸ |
| B15.21 | Sparklines and balance line | Seeded walks | 7-day closes for the ten largest holdings; the balance line is their balances times each close, stated as "From the 10 largest holdings" | ⏸ |
| B15.22 | Activity | Five invented trades | `POST /api/preview/activity`: the five latest signatures and the wallet's own balance changes (received, sent, swapped, failed), valued at the live price, linked to Solscan | ⏸ |
| B15.23 | Header | "Portfolio · Main wallet · 6 assets · synced 12s ago"; search; bell; Deposit | Same title; "{address} · N tokens · scanned {time}"; search finds a token and charts it (never filters the list, V-BR1); the bell is the project notifications popover (guest state, B15.32); CTA "Try a test bill" to P01 | ⏸ |
| B15.24 | Balance card | Send, Receive, Swap; staking rewards; unrealized gain | Check all tokens (lifts the safety queue limit; the queue keeps its concurrency of 2; once every token is requested the same slot shows "All tokens checked" at rest, so the row does not shift, owner row 107), Try a plan (scrolls to the plan trial and focuses its amount field, instant under reduced motion), Share this preview (copies the absolute `/preview?address=` URL, announced politely; failure assertive) (owner row 93), icons SecurityCheck, Sent, Link01; stats "7 day change", "No price" (excluded count) and "Scanned" with the source in its title | ⏸ |
| B15.25 | Rail | Overview, Wallets, Markets, Swap, Staking, Settings | In-page links: Overview, Holdings, Price chart, Activity, Plan trial, Safety checks (`aria-current="location"`) | ⏸ |

**karaui wallet-card (S1) and agent-progress (S3)**

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B15.26 | Card | `rounded-4xl` 32px, `max-w-xs`, `border-border`, no surface | `rounded-card` 24px (shared role), same width and edge, `bg-card` | ⚖ |
| B15.27 | Hydration (React #418 on the demo) | `useReducedMotion()` read in the first client render changes markup; balance via `toLocaleString(undefined)` uses the server's locale on the server and the browser's on the client | `usePrefersReducedMotion` (server snapshot false), balance formatted with a fixed `en-US` locale; relative times wait for the client clock (`useClientNow`) | ⚖ |
| B15.28 | Avatar | DiceBear glass SVG from `api.dicebear.com` | `identityTile(address)` with the address's first two characters (no third-party request) | ⚖ |
| B15.29 | Account panel ARIA | `role="listbox"` with `role="option"` buttons and a copy button inside each option | A plain list of buttons with `aria-current` and the copy button beside each (an option may not hold another control) | ⚖ |
| B15.30 | Accounts and search | Demo accounts; free-text recent searches | Accounts are the previewed and recent wallets plus the sample; the search morph is the address field (`PREVIEW_COPY.label`, body as description, `isSolanaAddress` check, `PREVIEW_COPY.invalid` linked by `aria-describedby`), with a Paste button (C03) and the sample offered when not in recents | ⏸ |
| B15.31 | Actions | Send, Deposit, Swap, Buy | Preview (opens the search), Pay a bill, Create invoice, Copy address (owner row 85); Pay a bill and Copy are disabled until a wallet is read | ⏸ |
| B15.32 | Bell | Ghost icon button; pulse dot | The project `NotificationsBell` popover with the karaui trigger and pulse dot (new `triggerClassName`, `iconClassName`, `unreadMark` props). Guests (no session from `getSession()` on the page) get no feed request; the popover says `NOTIFICATIONS_GUEST` with a "Sign in" link to `LOGIN_ROUTE` (owner rows 92, 95); signed-in users keep the list. Same for the hyperblur header bell | ⏸ |
| B15.33 | Balance delta | Change since the last render | The wallet's 24h change in USD | ⏸ |
| B15.34 | Sample | None | "Use a sample wallet" with its short address under the actions when no wallet is read (spec C30) | ⚖ |
| B15.35 | Icons | lucide Bell, Eye, EyeOff, Search, History, ChevronDown, Check, Copy, TrendingUp/Down, action icons | Hugeicons Notification03, View, ViewOffSlash, Search01, Clock01, ArrowDown01, Tick02, Copy01, ArrowUpRight01/ArrowDownRight01, View, CreditCard, Invoice01, Copy01 | ⚖ |
| B15.36 | Agent progress, reduced motion | Opacity still pulses `[.35,.8,.35]` forever | Static at 0.8 (WCAG 2.3.3, feel FEEL-B17) | ⚖ |
| B15.37 | Agent progress, timer ink | `text-muted-foreground/70` (about 3.3:1 light, 3.5:1 dark) | Full `muted-foreground` (WCAG 1.4.3) | ⚖ |
| B15.38 | Agent progress, count | `role="status"` "Churning, in progress" | Verb "Checking safety", glyph and timer while the queue runs; "Checked N of 10" beside it in the same text style as a `progressbar` with `aria-valuetext`; batch results announced through the live region (C32); "Check next 10" beside it (owner row 86) | ⏸ |
| B15.39 | Motion | Springs `MORPH` (0.5, bounce 0.22), glide, list stagger 0.035 / 0.12, press `SPRING_PRESS`, input fade 0.15s | Springs and stagger exact (`KARAUI_MORPH`, `KARAUI_GLIDE`, `KARAUI_LIST`); fade on `MOTION_DURATION.fast` (owner row 19) | ✅ |
| B15.40 | Coin tile | `linear-gradient(135deg, colour, #1a1d22)` under white initials | `linear-gradient(135deg, identity-N-edge, identity-N-light)` under the `identity-N` ink, the brief's verified identity pair, so the initials hold contrast in both themes; the coin ring stays exact (`--shadows-hb-crypto-coin`). A token logo, when CoinGecko has one, fills the coin through `TokenIcon` | ⚖ |
| B15.41 | Balance delta pill | `bg-emerald-500/15 text-emerald-600` (dark `text-emerald-400`), red likewise | The state pair `success-light` / `success` and `error-light` / `error` (brief, TOK-B5): the alpha form measured 4.43:1 in light (axe `color-contrast`, WCAG 1.4.3) | ⚖ |
| B15.42 | Attribution | None | CoinGecko `Attribution` under the holdings table (prices and safety results) and the price chart, besides the plan-trial result (X-S1, V-BR17) | ⚖ |
| B15.43 | Plan trial rate in dev | — | The sample FX table (`INVOICE_SAMPLE_SEED.fx`) rides in `PreviewSeed.fx` from `loadPreviewSeed`, used only when `GET /api/fx` fails (`orSeed`), so the plan trial is not stuck on "Getting today's rate" with the backend down | ⚖ |

### B16. P10 User detail: devl "Member details" drawer as a page + ndeko dialog-08 (owner row 67)

Owner row 67: devl's drawer (B13.22) is promoted to the P10 page, its facts card gains phone, bio and updated, a three-way status menu in devl's role-menu style sits beside the role menu, self-demote and self-suspend go through a confirm, self-delete is withheld, and delete asks for the name through ndeko [dialog-08](https://ui.ndekocode.dev/r/dialog-08.json) (fetched 2026-12-15; one file, already Base UI). The P09 parts are reused, not re-sourced.

Files: [users/[id]/page.tsx](../app/%28dashboard%29/dashboard/%28admin%29/users/%5Bid%5D/page.tsx), [layout.tsx](../app/%28dashboard%29/dashboard/%28admin%29/users/%5Bid%5D/layout.tsx), [loading.tsx](../app/%28dashboard%29/dashboard/%28admin%29/users/%5Bid%5D/loading.tsx), [error.tsx](../app/%28dashboard%29/dashboard/%28admin%29/users/%5Bid%5D/error.tsx), [sections/user-detail.tsx](../components/sections/user-detail.tsx), [sections/user-detail-head.tsx](../components/sections/user-detail-head.tsx), [features/user-status-menu.tsx](../components/features/user-status-menu.tsx), [features/user-self-confirm.tsx](../components/features/user-self-confirm.tsx), [features/user-delete-confirm.tsx](../components/features/user-delete-confirm.tsx), [features/user-toast-dock.tsx](../components/features/user-toast-dock.tsx), [features/user-detail-skeleton.tsx](../components/features/user-detail-skeleton.tsx), [ui/user-detail.ts](../lib/ui/user-detail.ts), [dashboard/user-detail-copy.ts](../lib/dashboard/user-detail-copy.ts), [hooks/use-user-detail.ts](../lib/hooks/use-user-detail.ts); extended: [features/user-detail-facts.tsx](../components/features/user-detail-facts.tsx) (`full`), [features/user-detail-actions.tsx](../components/features/user-detail-actions.tsx) (`canRemove`, `className`), [dashboard/users.ts](../lib/dashboard/users.ts) (`getUser`), [actions/update-users.ts](../lib/actions/update-users.ts), [actions/remove-users.ts](../lib/actions/remove-users.ts)

**devl drawer as a page**

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B16.1 | Frame | 420px right drawer (`max-w-[420px]`, `border-l`, devl panel shadow, spring 420/42) over the console | A page in the users frame (`USERS_FRAME_OUTER`, `USERS_FRAME`): from `@4xl` two columns, record and devices beside a 22rem activity rail; one column below. The drawer's spring and scrim go with the drawer (a route has no overlay) | ⏸ |
| B16.2 | Drawer header | 48px bar: "User details" caption, "Open full profile", close | "All users" back link to P09 carrying the list's query (offset, filters, sort), so the page returns where it left; the name becomes the page `h1` at `text-h3` (drawer `Drawer.Title` `text-h4`), matching the P09 title row | ⚖ |
| B16.3 | Facts card | Joined, last active, two-factor, location, teams | Same card (`DEVL_CARD`, 2 columns, `gap-x-4 gap-y-3 p-4`) with email, phone, updated and bio added through `full` (owner row 67); the drawer passes nothing and is unchanged. Unset values read "Not set" (B13.28) | ⏸ |
| B16.4 | Status control | Suspend / Reactivate button only | A three-way menu (Active, Pending, Suspended, each with a one-line consequence) built as `UserRoleMenu` is: the status tag as trigger, the chevron revealed on hover and focus, a labelled radio group (owner row 67). The Suspend / Reactivate button stays beside it | ⏸ |
| B16.5 | Acting on yourself | Role pill without a menu and no footer for the signed-in admin | Role and status menus are live for yourself; demoting yourself, or setting yourself to suspended or pending, opens a consequence-first confirm with focus on the keep action. Remove is withheld with the line "You can't remove your own account. Another admin can." `updateUsers` takes a lone self id (the backend allows an admin to patch their own role and status) and still refuses self inside a bulk change (owner row 67) | ⏸ |
| B16.6 | Footer actions | Bottom bar, `border-t p-4`, two `flex-1` buttons | Same component and buttons, set in the head row's right side (`@3xl:w-80`, no rule) and below the identity on narrow screens: a page's title row carries its actions (SEC-B9) | ⚖ |
| B16.7 | Outcome | Console bar toast | Same `UserBarToast` in a bottom dock with a persistent `role="status"` region (B13.26). After a remove, the toast is raised and P09 shows it | ✅ |
| B16.8 | Mutations | Local state | Role and status are optimistic and roll back on failure; `updateUsers` and `removeUsers` revalidate P09 and every changed `userRoute(id)` | ✅ |

**ndeko dialog-08 (typed confirmation)**

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B16.20 | Registry dependencies | ndeko `button`, `dialog`, `icons`, `input`, `label`, `status-orb`, `theme` | The ndeko ports already in the project: `NdekoStatusOrb`, `NdekoInput`, `NdekoField` + `NdekoFieldLabel` for the label (Base UI `Field` links it). Buttons take ndeko's own mapping (`NDEKO_BUTTON_VARIANT`, `NDEKO_BUTTON_SIZE`) on the project `Button` so the busy state carries. No new packages | ✅ |
| B16.21 | Dialog primitive | ndeko `Dialog` (dismissable by outside click) | The project taut `AlertDialog`: a blocking destructive confirm is an alert dialog that dims the page and ignores outside clicks (LST-B3, APG alertdialog) | ⚖ |
| B16.22 | Width | `max-w-md` | `sm:max-w-md`; a bottom sheet below `sm` as every project dialog (PRI-B17) | ✅ |
| B16.23 | Layout | Content `p-6 gap-4`; orb above a centred header `px-8`; label and input `gap-2`; footer of two `flex-1` `lg` buttons | Same insets: column `px-6 pt-6 gap-4`, header `px-8 pt-0` centred, field `px-6 pt-4` with `gap-1.5` (ndeko's own field gap, B2.6), footer `px-6 pt-4 pb-6`, two `flex-1` `dense-lg` buttons | ✅ |
| B16.24 | Glyph | lucide `Trash2Icon`, stroke 2.25 | Hugeicons `Delete02Icon`, stroke 2.25 (lint `ICON_SET`) | ⚖ |
| B16.25 | Initial focus | Base UI default (the first tabbable, the input) | Cancel (LST-B4: initial focus on the safe action), kept by the owner (rows 101–102). Typing needs one Tab or a tap first | ⏸ |
| B16.26 | Confirm | `DialogClose` turns on at an exact match and closes | Turns on at the same exact, case-sensitive match; it stays open while removing (`loading`), then the page returns to P09 with the removal announced. A refusal shows inline (`role="alert"`); a 404 (already gone) returns to P09 with that said (P10-S3) | ⚖ |
| B16.27 | Copy | "Delete Atlas Redesign?", tasks and files "removed for good", "Project name", "Delete project" | "Remove {name}?", "They lose access right away and this can't be undone. Bills and payments they made stay. To confirm, type {name}.", label "Their full name" (or "Their email" when no name is set), "Remove user": the app's verb for this action since P09, kept by the owner (rows 101–102) | ⏸ |
| B16.28 | Reset | Typed name cleared on each open | Same | ✅ |
| B16.29 | Route boundaries | None (a drawer) | P09's `page`, `loading` and `error` sit in `users/(list)/`, so entering P10 shows P10's own skeleton, not the list's, and `[id]/layout.tsx` answers an unknown id with a real 404 (owner rows 101–102) | ✅ |
