# Phase 2 report: tokens

Branch `cage4d/design-system`, one commit, not pushed. Scope as set in `prompts/phase-2-go.md`. The changes are in `frontend/styles/tokens.css` and `frontend/styles/globals.css` only.

**Component files touched: none.** No token rename forced a component edit, because every existing name still resolves. `lib/site/fonts.ts` is unchanged: the `wdth` axis stays loaded for one release, as DIRECTION §3 says.

## 1. Applied

| DIRECTION | What changed |
| --- | --- |
| Fix | Dark `border-dark` 0.54 → **0.56**. It now clears 3:1 on every surface level, with surface-4 the lowest at 3.19:1 |
| §4a neutrals | Dark page 0.17→0.145, card 0.205→0.18, muted 0.24→0.215, `text-inverse` follows the page. Light page 0.97→0.985, card →white, muted 0.945→0.955, text 0.22/0.012→0.2/0.02 h258, text-secondary 0.42/0.012→0.45/0.03 |
| §4b surfaces | New `--colors-surface-3`, `--colors-surface-4` (dark 0.245 / 0.275, light white) and `--colors-highlight-edge` (dark white 4%, light white 70%). Mapped as `bg-surface-3`, `bg-surface-4`, `highlight-edge`. `--color-popover` now points at surface-3, so all 11 `bg-popover` consumers (menus, tips, floating bars) sit one step above the card in dark |
| §4c depth | `--depth-{1..4}-border`, `-highlight` and `-shadow`, plus a `--depth-N` composite (ring + highlight + shadow) for surfaces that draw no border. Light values follow the hairline + soft shadow model. In dark, level 1 has no shadow and levels 2–4 cast black shadows at 40/50/60%. Mapped as `shadow-depth-1..4` |
| §4d radii | Ladder 2/4/6/10/12/16/20/full, with `--radii-3xl` 20 px added. `xl` moves 14→12 to sit on the ladder (18 `rounded-xl` uses get 2 px tighter) |
| §4e type | `--font-widths-display` 85→100 (normal width, checked in the browser: `"wdth" 100`). h1/h2 weight 600→500. Size-specific tracking: display −0.025em, h1 −0.02em, h2 −0.015em, h3 −0.01em. New `display` role (clamp 40→64 px, line-height 1.05, weight 500) as `text-display`. New `stat` role (40 px, weight 400, tabular) as `text-stat` and `stat`. New `lead-pair` utility (secondary text with the first or strong phrase in primary text) |
| §4f spacing | `--spacing-32` 8rem and `--margins-section-2xl` (Tailwind `section-2xl`) |
| §4g motion | `--timing-functions-drawer` `cubic-bezier(0.32, 0.72, 0, 1)` (Tailwind `ease-drawer`). Preset names are declared, empty for now (see §4) |

## 2. Aliases, not deletions

Proof that nothing was removed: every custom property defined in `tokens.css` and `globals.css` at HEAD is still defined after the change. There are **0** removed names and 72 added. Every `var(--…)` reference in `app/`, `components/`, `lib/` and `styles/` resolves to a defined name. The leftovers that don't resolve are the same as at HEAD: Base UI runtime vars (`--anchor-*`, `--toast-*`, `--transform-origin`…), Tailwind internals (`--tw-*`) and template-string prefixes.

### Shadow aliases → depth levels

The comment on each line in `tokens.css` names its level. The dark overrides of these aliases are removed: they follow their level's dark values now.

| Level | Aliases |
| --- | --- |
| 1 shadow | `xs`, `sm`, `level-1`, `ndeko-card`, `ndeko-tab`, `devl-tab`, `devl-card`, `devl-indicator` |
| 1 composite | `surface-3` |
| 1 highlight | `surface-rim-3`, `handoff-panel`, `hb-crypto-card`; `callout` = inset edge + highlight |
| 2 shadow | `md`, `level-2`, `card-elevated` |
| 3 shadow | `lg`, `command-pill`, `devl-bar`, `devl-panel`, `devl-tip`, `hb-crypto-tip` |
| 3 composite | `menu`, `popover` |
| 4 shadow | `xl`, `command-dialog`, `command-panel` |
| 4 composite | `dialog`; `toast` = level 4 + the existing toast ring colour |

These are not aliased on purpose, because they are not elevation: state and selection rings (`pay-method-on`, `stepper-current`, `auth-error`, `handoff-focus`, `hb-crypto-row-on`, `hb-crypto-coin`), control insets and bevels (`segmented-inset`, `thumb`, `ndeko-switch-thumb`, `ndeko-keycap`, `tile`, `button`, `empty-state-media`) and illustration and accent glows (`handoff-card`, `handoff-phone`, `handoff-scan`, `hb-pagination`, `hb-crypto-logo`, `hb-crypto-cta`). `2xl` stays empty because nothing uses it. Phase 3 can decide per component whether any of these should join a level.

### Radius aliases → ladder

| Alias | Was | Now |
| --- | --- | --- |
| `cubby-lg` | 12 | `xl` 12 (no change) |
| `ndeko-md` | 8 | `lg` 10. 6 and 10 are equally near; I picked 10 because it matches the 12 px fields beside it |
| `spotlight` | 22 | `3xl` 20 |
| `dialog` | 24 | `3xl` 20 on sm and up. Phone sheets keep 24 through `--radii-sheet` (below 40 rem) |
| `card` | 24 | `3xl` 20 on public and auth pages, `2xl` 16 in the dashboard (Q7) |

**How the dashboard gets 16 px without a component edit.** The dashboard is the only layout that renders a `<header>` directly before `<main id="main">`. `:where(header + #main) { --radii-card: var(--radii-2xl) }` re-scopes the card radius there. I checked the computed value in the browser: 16 px on users, stats and settings, and 20 px on checkout, receipt, preview and login. The risk: if the dashboard layout changes order, cards fall back to 20 px. That is harmless, but Phase 3 should replace this with a `data-surface="dashboard"` hook when it touches the shell, which would be a one-line component change with Hckerson's OK.

**Auth cards** follow the public value: 24 → 20. This bends owner row 47 ("auth cards keep 24px") and is listed as pending in DECISIONS Q7.

## 3. Contrast: every pair on every surface level

WCAG 2.1 ratios, computed with colorjs.io from the shipped `tokens.css` (script: `tools/matrix.mjs` in the scratchpad). Text needs 4.5, control boundaries and focus need 3. **0 failures** in either theme.


### light

| Role (min) | bg | bg-alt | bg-muted | surface-3 | surface-4 |
|---|---|---|---|---|---|
| text (4.5) | 17.34 | 18.10 | 15.88 | 18.10 | 18.10 |
| text-secondary (4.5) | 7.12 | 7.43 | 6.52 | 7.43 | 7.43 |
| text-muted (4.5) | 6.26 | 6.53 | 5.73 | 6.53 | 6.53 |
| primary-dark (4.5) | 7.62 | 7.95 | 6.98 | 7.95 | 7.95 |
| accent-dark (4.5) | 8.99 | 9.39 | 8.24 | 9.39 | 9.39 |
| highlight-dark (4.5) | 7.48 | 7.81 | 6.85 | 7.81 | 7.81 |
| success (4.5) | 5.41 | 5.65 | 4.96 | 5.65 | 5.65 |
| warning (4.5) | 5.43 | 5.67 | 4.98 | 5.67 | 5.67 |
| error (4.5) | 5.82 | 6.07 | 5.33 | 6.07 | 6.07 |
| info (4.5) | 6.19 | 6.46 | 5.67 | 6.46 | 6.46 |
| border-dark (3) | 3.78 | 3.94 | 3.46 | 3.94 | 3.94 |
| focus (3) | 4.78 | 4.99 | 4.38 | 4.99 | 4.99 |

| Chip / fill pair (4.5) | ratio |
|---|---|
| success on success-light | 4.96 |
| warning on warning-light | 4.90 |
| error on error-light | 5.21 |
| info on info-light | 5.55 |
| primary-dark on primary-light | 6.88 |
| text-inverse on primary | 5.99 |
| text-inverse on success | 5.49 |
| text-inverse on warning | 5.51 |
| text-inverse on error | 5.90 |
| text-inverse on info | 6.28 |

| Surface step | ratio |
|---|---|
| background-alt vs background | 1.04 |
| background-muted vs background-alt | 1.14 |
| surface-3 vs background-muted | 1.14 |
| surface-4 vs surface-3 | 1.00 |
| border vs background | 1.24 |

### dark

| Role (min) | bg | bg-alt | bg-muted | surface-3 | surface-4 |
|---|---|---|---|---|---|
| text (4.5) | 17.11 | 16.26 | 15.15 | 14.03 | 12.82 |
| text-secondary (4.5) | 10.60 | 10.07 | 9.38 | 8.69 | 7.94 |
| text-muted (4.5) | 7.41 | 7.04 | 6.56 | 6.08 | 5.55 |
| primary-dark (4.5) | 10.23 | 9.72 | 9.05 | 8.38 | 7.66 |
| accent-dark (4.5) | 12.94 | 12.30 | 11.46 | 10.61 | 9.70 |
| highlight-dark (4.5) | 12.10 | 11.50 | 10.71 | 9.92 | 9.07 |
| success (4.5) | 10.08 | 9.57 | 8.92 | 8.26 | 7.55 |
| warning (4.5) | 10.78 | 10.24 | 9.54 | 8.84 | 8.08 |
| error (4.5) | 7.45 | 7.08 | 6.59 | 6.11 | 5.58 |
| info (4.5) | 8.56 | 8.13 | 7.57 | 7.01 | 6.41 |
| border-dark (3) | 4.26 | 4.04 | 3.77 | 3.49 | 3.19 |
| focus (3) | 8.55 | 8.12 | 7.56 | 7.00 | 6.40 |

| Chip / fill pair (4.5) | ratio |
|---|---|
| success on success-light | 6.78 |
| warning on warning-light | 7.22 |
| error on error-light | 5.10 |
| info on info-light | 5.83 |
| primary-dark on primary-light | 7.07 |
| text-inverse on primary | 7.94 |
| text-inverse on success | 10.08 |
| text-inverse on warning | 10.78 |
| text-inverse on error | 7.45 |
| text-inverse on info | 8.56 |

| Surface step | ratio |
|---|---|
| background-alt vs background | 1.05 |
| background-muted vs background-alt | 1.07 |
| surface-3 vs background-muted | 1.08 |
| surface-4 vs surface-3 | 1.09 |
| border vs background | 1.19 |


Two more pairs:

- **Muted text on a pressed row** (the wash over muted, the tightest live case): light 4.80, dark 5.50.
- **Light surfaces 3 and 4 are both white.** Light floats separate by shadow and edge, not fill, so their 1.00 step is intended. Dark steps are 1.05–1.09 per level, and the border on the page is 1.19 (Q6).

### Chart palette (dataviz six-checks)

`validate_palette.js --pairs all` against the new card surfaces. The chart hues are unchanged; only the surfaces moved.

| Mode | Surface | Palette | Result |
| --- | --- | --- | --- |
| Light | `#ffffff` (card) | `#209993, #e26b1b, #8838a8` | All pass. Worst CVD ΔE 14.2 (protan), normal 25.9, all ≥ 3:1 |
| Dark | `#101213` (card 0.18) | `#18a7a1, #ec7622, #9b4bbb` | All pass. Worst CVD ΔE 13.9 (deutan), normal 26.6, all ≥ 3:1 |

## 4. A deviation to review: motion presets are declared empty

DIRECTION §4g asks for named presets. The repo's `styles/tokens.test.ts` (brief TOK-B19) fails on any token that has a value but no consumer, and nothing consumes a preset until Phase 3 wires components. So the 20 preset names (`--durations-press`, `--scales-press`, `--durations-menu-enter`/`-exit`, `--durations-popover-*`, `--scales-popover-from`, `--durations-panel-swap`, `--durations-sheet`, `--durations-count`, `--durations-signature-settle`, and the matching `--timing-functions-*`) are **declared empty**. That is the repo's own convention for "waiting" tokens, like `--spacing-0`. The approved values sit in the comment above them, with reduced-motion twins, and Phase 3 fills each one when its first consumer lands. `--spacing-20` stays empty for the same reason, while `--spacing-32` has a consumer (`--margins-section-2xl`). The new depth, surface and type tokens all have consumers through `@theme` or the alias chain, so they are filled.

## 5. Verification

| Check | Result |
| --- | --- |
| `npm run type-check` | Pass |
| `npm run lint` | Pass |
| `npm test` | Pass, 60 files / 359 tests. This was red once at first (the TOK-B19 test above) and green after the fix |
| Name proof | 0 names removed; no new unresolved `var()` |
| Screenshots | `refs/phase-2/`: 8 routes × light/dark at 1440 (`<route>-<theme>.jpg`). Before/after side by side for landing, checkout (`pay`), receipt and users (`compare-*.jpg`; "before" is the Phase 1 capture of the same commit). 390 px for checkout and receipt (`*-390-*.jpg`, full page) |

What changed visually, at a glance: dark pages are a step deeper, and cards, menus and dialogs separate by one small lightness step each instead of a uniform grey. Headings are normal width and weight 500, so the Plex Condensed look is gone. Public cards and dialogs are 20 px, dashboard cards 16 px. Light mode is close to before: whiter cards on a whiter page, and slightly bluer ink. No page broke. Layouts, data and copy are untouched. Checkout and receipt at 390 px wrap as before.

## 6. Not done here (Phase 3+)

- Components still use their own shadow and radius classes. They now resolve through the levels, but nothing uses `shadow-depth-N` or `text-display` directly yet.
- Wiring the motion presets (Q8: instant dashboard menus and command palette; public popovers keep `popover`).
- The Q9 "Sample data" badge, the `/design` showcase (Q2), and replacing the `header + #main` scope with a real hook.
- Hckerson sign-off on Q1, Q2, Q7 and Q10 before anything ships to `hckerson/development`.
