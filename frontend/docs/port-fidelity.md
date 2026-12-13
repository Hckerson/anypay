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
| B2.18 | Newsletter field boundary | `ring-foreground/12` (`/15` dark), about 1.3:1 | `ring-input` (`border-dark`) in both themes: the source edge fails 3:1 on an empty field (PRI-B12, WCAG 1.4.11, owner row 30) | ⚖ |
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
| B3.24 | Search slot | 260×36 search button, 10px radius, ⌘K hint, collapses ≤860px | Ported (owner row 24): 260×36 (`w-65 h-9`), 10px, `border` edge, page-grey fill on the white bar, ⌘K / Ctrl K key cap, collapses to a 36px icon under 860px; opens the PanelUI command palette (Create an invoice + tabs; measured: palette opens with 4 items) | ✅ |
| B3.25 | Account menu | Gradient avatar and own menu | dgit account menu (owner row 12) | ⏸ |
| B3.26 | Bell panel and rows | Bell calls a handler, no panel | Popover with rows (owner row 18) | ⏸ |
| B3.27 | Underline easing | Overshoot curve | Ease-out (owner row 11) | ⏸ |
| B3.28 | Tab type size | 13.5px | 13px (a new type token can hold 13.5px once A11 is reworded) | ➖ |
| B3.29 | Landmark | One `nav` around everything | `header`, crumbs `ol`, tabs `nav` | ⚖ |
| B3.30 | Tab and bell on touch | 32px, 36px | 44px | ⚖ |
| B3.31 | Colours | Hex values | Same-role tokens (owner row 11) | ⚖ |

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
| B6.74 | Panel shadow and edge | `shadow-menu` (alpha ring + 3 layers) | `shadow-menu` token: 1px `border` ring + `0 8px 16px -4px` 32% + `0 24px 32px -8px` 40%, no border (measured) | ✅ |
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
| B6.85 | Chip checked | 1px ring `gray-alpha-400` | `ring-1 ring-border` on checked (measured 1px border ring, no shadow) | ✅ |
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

### B7. Checkout parts: hyperblur transaction-list, download-qr-handoff, stepper; litt callout; bollard split-allocator, qr-share

S4 (hyperblur pay-method-picker + onchain-ui asset-row) was replaced by the owner mid-port (paceui Bill Checkout methods list, later run); its started files are not part of B7. No headless run was allowed in this session, so every value row that needs a computed-style proof stays ❌ "proof pending".

**Payment progress** · [features/transaction-list.tsx](../components/features/transaction-list.tsx), [features/transaction-row.tsx](../components/features/transaction-row.tsx), [ui/transaction-list.ts](../lib/ui/transaction-list.ts), [pay/progress.ts](../lib/pay/progress.ts), [sections/payment-progress.tsx](../components/sections/payment-progress.tsx)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B7.1 | Colours | Dark hex palette, `#2f7bff` accent, `#3ecf8e` income, `#f5a524` pending | Same-role tokens: surface `background-alt`, text roles, `primary` open wash 11%, `success` income, `warning` pending chip | ⚖ |
| B7.2 | `surface` and `accent` props | Accept any colour string | Removed: a colour prop injects literals the token rule bans (brief, TOK-B4) | ⚖ |
| B7.3 | Merchant tile colour | Hue hashed from the merchant name (hsl) | Tile takes the payment status tone (`LEG_STATUS_MARKS`): one job per hue (brief) | ⚖ |
| B7.4 | Data | Flat list grouped in the component; numeric amounts summed for the day net | Groups built in `lib/pay/progress.ts`; amounts are preformatted strings and the net is optional, because money is bigint (`lib/money.ts`); the status endpoint carries no per-payment amount, so the amount slot is empty for payments | ⚖ |
| B7.5 | Type | 13 / 11 / 12 / 10px | `text-sm` 13, `text-micro` 11 (600, role weight), `text-caption` 12, `text-micro` for 10px | ➖ |
| B7.6 | Entrance | 0.36s, 40ms stagger, (.2,.8,.2,1) | `--durations-slow` 320ms, `--durations-stagger` 40ms, out curve | ➖ |
| B7.7 | Drawer and detail motion | 0.3s rows, 0.25s detail, 50ms delay | slow 320ms, normal 200ms, 40ms delay | ➖ |
| B7.8 | Copy button | 26px native button, inline SVG icons, 1.6s feedback | taut Button `xs` (32px), Hugeicons Copy01 / Tick02, `COPY_FEEDBACK_MS` 2s (button rule; icon-set rule) | ⚖ |
| B7.9 | Detail radius | 9px | 10px (`rounded-lg`, within 2px) | ➖ |
| B7.10 | Spacing, tile, container query, sticky day header | 7/10px padding, 32px tile, hidden under 300px | Same px on the 4px scale (`py-1.75`, `px-2.5`), `@max-[300px]` | ❌ proof pending |

**Wallet hand-off** · [sections/wallet-handoff.tsx](../components/sections/wallet-handoff.tsx) and its `-copy`, `-form`, `-visual`, `-qr` parts, [ui/wallet-handoff.ts](../lib/ui/wallet-handoff.ts)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B7.11 | QR | Decorative pseudo-random pattern, regenerated per refresh period | Real QR of the checkout URL via `qrcode.react` (level Q so the centre logo never breaks the scan). The refresh period is 0 in the checkout (`HANDOFF_REFRESH_SECONDS`), since a bill link never changes, so the "Code refreshes in" timer is not shown (owner row 46) | ⚖ |
| B7.12 | Logo in the QR | Product "S" glyph on accent→indigo gradient | AnyPay mark (glyph, mono) on `primary`→`primary-dark` gradient | ⚖ |
| B7.13 | Colours and gradients | Dark-only hex, violet accent, sky glow | Character tokens `--gradients-handoff-*` built from colour roles; accent → `primary`, sky glow → `accent` (one action family) | ⚖ |
| B7.14 | Panel and card radius | 28px panel, 26px card, 24px phone screen | Card role `rounded-card` 24px (shared role adapts) | ⚖ |
| B7.15 | QR and logo radius | 18px, 13px | 16px, 14px (within 2px) | ➖ |
| B7.16 | Shadows, float, scan line | Source values | Tokens holding exact values: `--shadows-handoff-card/-panel/-focus/-scan/-phone`, `--durations-handoff-float` 7s, `--durations-handoff-scan` 2.6s, `--timing-functions-handoff-scan` | ❌ proof pending |
| B7.17 | Title type | `clamp(28px, 4cqi, 44px)` / 650 | `text-h1` 28→40px / 600 (type role adapts) | ⚖ |
| B7.18 | Subtitle and steps type | 15px / 14px | `text-lg` 16 / `text-base` 14 | ➖ |
| B7.19 | Send button | Pill, near-white fill, scale .97 press | taut Button default (primary action, its own press) | ⚖ |
| B7.20 | Store links | 34px tall | 34px, 44px on coarse pointers (PRI-B11) | ⚖ |
| B7.21 | Icons | Inline SVG phone and download | Hugeicons SmartPhone01, Download04 | ⚖ |
| B7.22 | Copy | Slate product copy, "Get it for X" | AnyPay copy in `HANDOFF_COPY`; store labels from `WALLET_COPY.get` | ⚖ |
| B7.23 | Timer bar | `width 1s linear` | `--durations-tick` 1s linear, off under reduced motion | ❌ proof pending |
| B7.24 | Fresh fade | 0.6s ease | `--durations-slower` 480ms | ➖ |

**Safety callout** · [features/callout.tsx](../components/features/callout.tsx), [ui/callout.ts](../lib/ui/callout.ts), [sections/safety-detail.tsx](../components/sections/safety-detail.tsx)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B7.25 | Dependencies | litt base, litt button, litt icons | Project tokens, taut Button (`icon-sm` ghost), Hugeicons (owner row 38) | ⚖ |
| B7.26 | Radius | 8px (`--litt-radius-surface`) | Card role 24px (`rounded-card`; shared role adapts) | ⚖ |
| B7.27 | Surface | `surface-1`, 1px `line` inset, top highlight | `background-alt` + `--shadows-callout` (`border-light` inset, highlight 0.9 light / 0.06 dark) | ❌ proof pending |
| B7.28 | Type | body 15/22, small 14/20 | `text-base` 14/20, `text-sm` 13/20 | ➖ |
| B7.29 | Tone colours | litt fg-subtle, success, warning, danger | `text-secondary`, `success`, `warning`, `error` | ⚖ |
| B7.30 | Close button | litt sm ghost, 44px on coarse | taut `icon-sm` ghost (36px), `size-touch-min` on coarse | ⚖ |

**Dust plan** · [features/split-allocator.tsx](../components/features/split-allocator.tsx), `-row`, `-status`, [features/blast-radius-chip.tsx](../components/features/blast-radius-chip.tsx), [ui/split-allocator.ts](../lib/ui/split-allocator.ts), [pay/split.ts](../lib/pay/split.ts), [sections/dust-plan.tsx](../components/sections/dust-plan.tsx)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B7.31 | Editing | Full editor (inputs, give-rest, split evenly, scale down) | Read-only in the checkout: `SplitAllocator` gained `readOnly`; `DustPlan` sets it, so amounts cannot be typed and "Split evenly" and give/take are not rendered (V-BR1: legs come from the server; owner row 46) | ⚖ |
| B7.32 | Colours | amber, red, emerald, `bg-accent` hover | `warning`, `error`, `success`, `wash-hover` | ⚖ |
| B7.33 | Focus ring | 3px `ring/50` | 3px `focus` at full strength on buttons (PRI-B4 3:1); field keeps `focus/50` inside its own border | ⚖ |
| B7.34 | Buttons | Native 32px and 28px buttons | taut Button `xs` / ghost, height kept at 28px with `h-7` | ⚖ |
| B7.35 | Type | 14 / 12 / 11px | `text-base` 14, `text-caption` 12, `text-micro` 11 | ❌ proof pending |
| B7.36 | Icons | lucide Check, TriangleAlert, CircleAlert | Hugeicons Tick02, Alert02, AlertDiamond | ⚖ |
| B7.37 | field-hazard-status dependency | Whole package (status card, notice, meter, board, diff) | Only the parts these two components use: `BlastRadiusChip`, `ConsequenceSentence`, `mapFieldState`, fix-button classes | ⚖ |

**Approve and send** · [features/stepper.tsx](../components/features/stepper.tsx), [features/stepper-head.tsx](../components/features/stepper-head.tsx), [ui/stepper.ts](../lib/ui/stepper.ts), [sections/approve-and-send.tsx](../components/sections/approve-and-send.tsx)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B7.38 | Back / Next | Wizard buttons that move the step | Not rendered in the checkout: `Stepper` gained `controls` (default on); `ApproveAndSend` sets `controls={false}` and `allowClickNavigation={false}`, since the payment flow moves the step (owner row 46) | ⚖ |
| B7.39 | Colours | `#2f7bff`, white alphas, `#121212` | `primary`, text alphas, `background-alt` | ⚖ |
| B7.40 | Todo dot and title text | white 55% and 50% | `text-muted` (WCAG 1.4.3: 50% white fails 4.5:1) | ⚖ |
| B7.41 | Current ring | `0 0 0 4px` accent 22% | `--shadows-stepper-current` (exact) | ❌ proof pending |
| B7.42 | Motion | Fill .45s, dots .3s, panel .35s, (.2,.9,.2,1) | slower 480ms, slow 320ms, slow 320ms, out curve | ➖ |
| B7.43 | Check icon | Inline SVG, stroke 3.5 | Hugeicons Tick02 at stroke 3.5 | ⚖ |
| B7.44 | Controlled step | Internal state only | Kept; the section remounts with `initialStep` per phase | ⚖ |

**Share QR** · [features/qr-share.tsx](../components/features/qr-share.tsx), `-readback`, `-issues`, [qr/](../lib/qr/encode.ts), [ui/qr-share.ts](../lib/ui/qr-share.ts), [sections/share-and-blink.tsx](../components/sections/share-and-blink.tsx)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B7.45 | Encoder | One 312-line file | Split into `lib/qr/tables.ts`, `patterns.ts`, `encode.ts`, `check.ts` (150-line lint cap); logic unchanged, round-trip test added | ⚖ |
| B7.46 | QR colour | `fill="#000"` on white | `currentColor` on `--colors-qr-ink` / `--colors-qr-paper` (no literal colour in views) | ⚖ |
| B7.47 | Change fade | 250ms ease-out, `matchMedia` check | 200ms out curve, `usePrefersReducedMotion` (hydration-safe) | ➖ |
| B7.48 | Colours | amber, red, emerald | `warning`, `error`, `success` | ⚖ |
| B7.49 | Icons and fix buttons | lucide, native 24px buttons | Hugeicons, taut Button `xs` held at 24px with `h-6` | ⚖ |
| B7.50 | One-tap fixes in checkout | Change the URL | `ShareAndBlink` encodes `links.solanaPayUrl` (the Solana Pay request a wallet scans); the URL checks find no host on a `solana:` link, so only the length/density check applies and no one-tap fix shows (owner row 46) | ⚖ |

### B8. Checkout bill, methods and detail: paceui Bill Checkout; uai empty-state

paceui [Bill Checkout](https://paceui.com/blocks/app/payment) (`@paceui/app-payment-3`, licence not stated; owner rows 39, 41–43) ported whole in three parts: bill row (S1), methods list (S4), detail panel (S7 lines). uai [empty-state](https://uaiblocks.dev/components/empty-state) (`@uai/empty-state`; owner row 40) for S10. No headless run was allowed in this session, so every value row that needs a computed-style proof stays ❌ "proof pending".

**Bill (S1)** · [features/bill-row.tsx](../components/features/bill-row.tsx), [sections/checkout-bill.tsx](../components/sections/checkout-bill.tsx), [ui/bill-checkout.ts](../lib/ui/bill-checkout.ts), [pay/bill-checkout.ts](../lib/pay/bill-checkout.ts)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B8.1 | Bill status | 3 states (due, paid, attention), coloured word only | All 6 invoice statuses through `StatusTag` with `INVOICE_STATUS_MARKS` words plus a mark (OPEN, PARTIAL dot; PAID check; UNMATCHED, EXPIRED, CANCELLED cross) (brief: status never colour alone; owner brief) | ⚖ |
| B8.2 | Status icon box | Receipt / check / alert; muted, `emerald-500`, `amber-500` solid | Invoice01 / Tick02 / AlertCircle (Hugeicons); `bg-muted` + `border`, `bg-success`, `bg-warning`, `bg-error` (error added for UNMATCHED) under `text-inverse` | ⚖ |
| B8.3 | Icon swap and line motion | 0.18s, (0.22,1,0.36,1), scale .75 / y 2px | `MOTION_DURATION.normal` 0.2s, `MOTION_EASE.out` (same curve); reduced motion crossfades at 120ms, no travel | ➖ |
| B8.4 | Row radius | `rounded-md` (8px) | Card role `rounded-card` 24px (shared role adapts, as B7.26) | ⚖ |
| B8.5 | Icon box radius | 8px | 10px `rounded-lg` (within 2px; concentric with the 24px card at 14px inset) | ➖ |
| B8.6 | Type | 14px / 600 title, 12px subtitle, 14px / 600 amount | `text-base` 14px / 600, `text-caption` 12px, `text-base` 14px / 600 + `figure` | ❌ proof pending |
| B8.7 | Added rows | Bill row only | Pays to (short address + CopyButton), Vendor receives (USDC), Network, Note (`BILL_COPY.noNote` when empty) in the same row style (owner row 41/42) | ⏸ |
| B8.8 | Live region | `aria-live="polite"` on the bill row | Removed; `StatusTag` carries its own polite status, so the change is announced once | ⚖ |
| B8.9 | Amount | `Intl` currency string | `formatFiat` visible (aria-hidden) + spoken form with the currency name (`spokenFiat`), spec P02-S1 | ⚖ |

**Token choice (S4)** · [sections/token-choice.tsx](../components/sections/token-choice.tsx), [features/token-method-row.tsx](../components/features/token-method-row.tsx), [features/excluded-token-row.tsx](../components/features/excluded-token-row.tsx), [features/method-meta.tsx](../components/features/method-meta.tsx), [features/token-icon.tsx](../components/features/token-icon.tsx), [features/token-safety-mark.tsx](../components/features/token-safety-mark.tsx)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B8.10 | Selection semantics | `<button aria-expanded>` per method, click again to collapse | Base UI `RadioGroup` + `Radio.Root` (roving focus, arrow keys); collapse by Cancel only, a radio can't be unchecked by click (spec: single-select group) | ⚖ |
| B8.11 | Groups | "Cash Payment", "Crypto Payment" | `PICKER_COPY.title` "Pay with" = scan `options` in server order (never sorted or filtered); `PICKER_COPY.excluded` "Can't pay with" = `excluded` rows with `reasonText`, not selectable | ⚖ |
| B8.12 | Method meta line | fee summary • (zap) arrival | held • value • safety word + mark • covers / partial • (flash) fee covered • premium over market • Suggested (spec P02-S4) | ⚖ |
| B8.13 | Method icon | CDN brand logos, coloured gradient tiles | Scan `logoUrl` if present, else neutral `bg-muted` tile with Hugeicons Coins01 (owner brief: CDN logos not used) | ⚖ |
| B8.14 | Zap colour | `indigo-500` fill | `primary` fill | ⚖ |
| B8.15 | Method card border | `border` | `border-dark` at rest and selected (PRI-B12: the tile's boundary identifies the control) | ⚖ |
| B8.16 | Method card radius | 8px | `rounded-card` 24px (shared role) | ⚖ |
| B8.17 | Focus | Browser default on the button | 2px `focus` outline at 2px offset around the whole card (`has-focus-visible`), PRI-B4 | ⚖ |
| B8.18 | Collapse spring | stiffness 340, damping 32, mass 0.8 | Same, `BILL_COLLAPSE_SPRING`; reduced motion: opacity only, 120ms | ❌ proof pending |
| B8.19 | Safety word | None | SAFE / CAUTION / RISKY / UNKNOWN word (`SAFETY_BADGE`) + Hugeicons mark in `SAFETY_TONE` ink, `SAFETY_LABEL` for screen readers | ⚖ |

**Price lines (S7)** · [sections/price-hold.tsx](../components/sections/price-hold.tsx), [features/price-hold-timer.tsx](../components/features/price-hold-timer.tsx), [hooks/use-countdown-announce.ts](../lib/hooks/use-countdown-announce.ts)

| ID | Part | Original | Ours | State |
| --- | --- | --- | --- | --- |
| B8.20 | Detail rows | Amount, Method, Transaction fee, Estimated arrival | You pay (per line), Vendor receives, fee covered / repaid, one-time account setup (from `quoteLines` and the quote), as a `dl` | ⚖ |
| B8.21 | Time held | None | `SegmentMeter` (seconds left of `QUOTE_LOCK_SECONDS`, fed by `useCountdown` / `serverNow` via the page) inside `role="timer"`; announcements at 30s, 10s and expiry; "runs out soon" in text under 15s | ⚖ |
| B8.22 | Panel radius | 8px | 10px `rounded-lg` (within 2px) | ➖ |
| B8.23 | Buttons | 40px, 8px radius, Pay `bg-foreground` | taut Buttons, default size 40px, pill (control radius role); Pay in the action colour `primary` (brief: blue is action) | ⚖ |
| B8.24 | Busy | Spinner + "Processing..." label | taut `loading` (spinner replaces the label, width kept), accessible name `PAY_COPY.paying` (owner row 34 pattern) | ⚖ |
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
| B8.32 | Media inset highlight | `inset 0 1px 0` foreground 6% | `--shadows-empty-state-media` (exact; token to add) | ❌ proof pending |
| B8.33 | Type | Title 15/20, 13/18, xl; description 13/19, 12/17, 14/20; note 11.5 / 11 / 12px | `text-base` 14/20, `text-label` 13/18, `text-h3` 20/28; `text-sm` 13/20, `text-caption` 12/16, `text-base` 14/20; note `text-caption` 12/16 for all | ➖ |
| B8.34 | Title tracking | -0.01em | `--letter-spacings-heading` -0.015em (lint bans arbitrary tracking) | ⚖ |
| B8.35 | Page media numeral | Geist Mono, `clamp(3.5rem,10vw,6rem)` | Plex Mono, `text-h1` 28→40px (type role adapts) | ⚖ |
| B8.36 | Note colour | `subtle-foreground` | `text-muted` (ROW-B7: lowest step that reaches 4.5:1) | ⚖ |
| B8.37 | Action press and hover | `active:scale-[0.97]`, primary `brightness 1.08`, secondary 85/15 mix, 140ms out-quint | Same scale and brightness; secondary `--colors-empty-state-secondary-hover` (token to add); `--durations-fast` 120ms, `ease-out` (same curve) | ❌ proof pending |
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
