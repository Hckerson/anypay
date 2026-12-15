# Phase 3 report: components

Branch `cage4d/design-system`, not pushed. Scope as set in `prompts/phase-3-go.md`. `origin/hckerson/development` was at `a4e443e` before I started (no rebase needed).

## 0. Scope reading

Most components keep their class strings in `lib/ui/*.ts` modules rather than in the `.tsx` file, for example `lib/ui/button-variants.ts`, `lib/ui/menu.ts` and `lib/ui/dialog.ts`. The brief keeps `lib/` out of scope apart from the motion presets. I read that as keeping out data, logic and feature or section styling. A style module that only serves a part in `components/ui` or `components/patterns` is that part's styling, so it's in scope. Modules that style features and sections stay untouched: `receipt.ts`, `bill-checkout.ts`, `checkout-page.ts`, `hb-crypto*.ts`, `wallet-*.ts`, `admin-users.ts`, `metric-card.ts`, `transaction-list.ts`, `asset-row.ts`, `qr-share.ts`, `split-allocator.ts`, `stepper.ts`, `agent-progress.ts` and `dashboard-shell.ts`. Every `lib/ui` file I touch is listed in §3.

## 1. Duplicates: one base, thin wrappers

Written before any edit. The canonical component owns the look (surface, edge, radius, type, focus, press and hover). Each wrapper renders the canonical component with a mapped variant and keeps only its own behaviour on top. No import site changes.

| Family | Canonical | Wrapper → variant / size | What the wrapper keeps that the canonical doesn't have |
| --- | --- | --- | --- |
| Button | `ui/button.tsx` (`buttonVariants`, `tautSize`) | `NdekoButton`: default→`default`, secondary→`secondary`, outline→`surface` (new: card fill + edge), ghost→`ghost` with square shape, link→`link` with square shape, destructive→`destructive`. Sizes sm/default/lg→`dense-sm`/`dense`/`dense-lg` (new, 28/32/36 px), icon sizes→`icon-dense-*`. Rendered through Base UI `Button` | `nativeButton` and `focusableWhenDisabled` (Base UI), `role="link"` when it renders an anchor, no ripple |
| | | `KarauiButton` / `KarauiButtonLink`: primary→`default`, secondary→`surface`, outline→`outline`, ghost→`ghost`. Sizes sm/md/lg→`control-sm`/`control-md`/`control-lg` (new, the 32/36/44 control tokens), icon→`icon-control` | Rendered as `motion.button` / `motion.a`: spring press to 0.93, hover scale 1.02 on fine pointers, optional pointer ripple. These are Karaui's own behaviour under Q1, so I left them as they are |
| Input | `ui/input.tsx` (`inputVariants`) | `NdekoInput` → `Input`, variant `outline`, shape `rounded` (10 px), sizes→`dense-sm`/`dense`/`dense-lg` (new) | Nothing beyond the styling. `className` now lands on the control wrapper, and `nativeInput` is passed so search and file inputs keep native behaviour |
| Textarea | `ui/textarea.tsx` | `NdekoTextarea` → `Textarea` variant `outline`, `min-h` from the ndeko recipe | Plain `<textarea>` props; no Field wrapping is needed (Base UI `Field.Control` works standalone) |
| Field | `ui/field.tsx` | `NdekoField*` → `Field`, `FieldLabel`, `FieldDescription`, `FieldError` | Tighter gap (6 px) and caption-size description; its error keeps its own enter and exit fade |
| Avatar | `ui/avatar.tsx` | `NdekoAvatar*` → `Avatar`, `AvatarImage`, `AvatarFallback` | The `seed` mesh gradient fill and the image fade-in |
| Select | `ui/select*.tsx` (`select-styles.ts`) | `NdekoSelectTrigger` → `SelectTrigger` variant `outline`, sizes→`dense-sm`/`dense`/`dense-lg` (new); `NdekoSelectContent` → popup recipe shared through `select-styles` (level 3, surface-3) | Ndeko's selected mark, its item padding, and side and align defaults. Content keeps its own positioner because its props (`container`, `side`) differ from `SelectContent` |

## 2. Motion audit (improve-animations, quick, before any edit)

Findings I confirmed in the code. The groups fix them as noted.

| # | Severity | Location | Finding | Fixed in |
| --- | --- | --- | --- | --- |
| 1 | HIGH | `lib/ui/menu.ts:11` (`MENU_PANEL`) | Dashboard menus animate on open (120 ms scale from 0.96) and exit with `transition-none`. That is the reverse of Q8, which wants instant open and a 140 ms exit | Group 4, `menu` preset |
| 2 | HIGH | `lib/ui/command.ts:47`, `ui/command-dialog.tsx:69` | The command palette animates 200 ms when opened from its trigger. It's only instant from the hotkey. Q8 wants instant always | Group 4, `menu` preset |
| 3 | MEDIUM | `lib/ui/dialog.ts:11-13` | The dialog enters from `scale-85` with an overshoot curve. The scale delta is too big for a modal and the overshoot reads as a bounce | Group 4: `0.96` with `ease-out`, 200/140 |
| 4 | MEDIUM | `button-variants.ts`, `ndeko.ts`, `karaui.ts`, `command.ts` | Four press treatments: none on the canonical button unless `morph`, CSS 0.97 on Ndeko, a 0.93 spring on Karaui, and 0.96 or 0.97 in the command footer. The canonical filled buttons also have no hover state | Group 1, `press` and `hover` presets |
| 5 | LOW | `popup-motion` (globals), `select-styles.ts`, `ndeko-select.ts`, `tooltip.tsx` | Popover timing drifts between 120 ms and 200 ms, and the start scale between 0.95 and 0.97 | Group 4, `popover` preset |

Missed opportunities: none worth adding in Phase 3. The signature moments are Phase 4.

Left alone on purpose: Karaui's spring press and hover scale (Q1, its own behaviour), and `ripple.tsx`, which is the Material-style ripple and part of the canonical button's anatomy.

## 3. What each group changed (one commit each, not pushed)

| Commit | Group | Change |
| --- | --- | --- |
| `322169c` | 1 Actions | `pressable` utility; the `press` (0.97, 120 ms out) and `hover` presets are filled. Canonical button gets hover states, a `surface` variant, and dense and control sizes. NdekoButton and KarauiButton are now thin wrappers over `Button`. Karaui keeps its spring. |
| `99792a6` | 2 Inputs | Control edges use `border-dark` and focus uses `ring-focus` / `outline-focus`. Dense input and select sizes keep 16 px text on phones. NdekoInput, NdekoTextarea, NdekoField and NdekoSelectTrigger are wrappers. |
| `7aa3ad0` | 3 Surfaces | Card, settings surface, segmented thumb, empty state and auth card are on depth 1 and 2. Table rows use the shared wash with the hover preset. |
| `61ba037` | 4 Floating layers | `menu`, `popover` and `sheet` presets are filled. Menus and the command palette open in 0 ms and exit in 140 ms. Popovers, selects and tooltips grow from the trigger (0.97, 200/140). Dialogs use 0.96 with ease-out, and phone sheets use the sheet preset. Popover and select are on surface-3 / depth-3; dialog, command and toast are on surface-4. |
| `3479438` | 5 Status and identity | Status tags moved to solid chip pairs (`*-light` with ink), which fixes 4.08:1 and 4.33:1 failures (now ≥4.9:1 on every surface). NdekoAvatar is a wrapper over Avatar and keeps its mesh. |
| `cce2939` | 6 Small additions (droppable) | Dev-only "Sample data" badge from the root layout. `data-surface="dashboard"` replaces `:where(header + #main)`; `MainContent` forwards props. |
| `dd29c39` | 7 `/design` | Dev-only page: `notFound()` outside development and `noindex`. The app has no sitemap. It has one section per family, every variant × state, and depth and radius on real parts. Example data is labelled. It shows no rate or price. |

Files touched (49): see `git diff --name-only 07ec240..HEAD -- frontend`. Component sources: `ui/button, karaui-button, ndeko-button, ndeko-input, ndeko-textarea, ndeko-field, ndeko-select, ndeko-avatar, textarea, table, popover, tooltip`. Style modules: `lib/ui/button-variants, karaui, ndeko, segmented-control, input-variants, field-control, select-styles, ndeko-select, auth-card, card, settings, empty-state, menu, command, dialog, toast, status-tag, ndeko-mesh`. Also `styles/tokens.css` and `styles/globals.css`. No import sites changed. `lib/data` and price logic are untouched.

## 4. Checks

- Type-check, lint and `npm test` (60 files / 359 tests, including the tokens test) passed before every commit. Each preset was filled in the commit that first uses it.
- Focus rings are visible in both themes on landing, settings and `/design`, checked by tab-through probe with a 250 ms settle.
- Reduced motion: press scale stays 1, `--scales-popover-from` is 1, and menu, select and dialog only fade (probe measured opacity only, scale none).
- Motion probe: the dashboard menu is at opacity 1 on the first frame and closes in about 140 ms. The command palette from the hotkey is at opacity 1 on the first frame. The select origin is at the trigger.
- New colour pairs are the status-tag chip pairs, all ≥4.9:1. The old tints are recorded above.
- `origin/hckerson/development` was `a4e443e` at the start and before the last commit.
- Refs are in `refs/phase-3/g1…g5-*.jpg`. The viewer is at `viewer/phase-3.html` (not committed).

## 5. Deferred

- Loading buttons inherit `opacity-38` from disabled, so the spinner is faint on light variants (visible on `/design`). This is pre-existing; recommend a separate loading treatment in Phase 4.
- `KARAUI_TOUCH_TARGET` is still exported but unused.
- `UNSAVED_BAR` is not moved to level 3 yet. I left it with settings patterns to avoid touching the save flow.
- The production `notFound()` for `/design` was checked by reading the code (`samplesOn` is `NODE_ENV === "development"`). I didn't run a production build.
- Avatar's edge is now Avatar's `after:border` instead of Ndeko's hairline ring. The difference is barely visible.

## 6. Open questions

1. Q1 (Hckerson): do wrappers keep their own anatomy? I kept it everywhere. Recommend confirming before Phase 4.
2. Should loading get its own state instead of reusing disabled? I recommend yes.
3. Keep or drop the sample-data commit `cce2939`? I recommend keeping it. It is dev-only and makes sample screens obvious.
