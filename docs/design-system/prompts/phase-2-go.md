# Phase 1 review and Phase 2 go-ahead


---

Director's review of Phase 1: **approved, with one fix and a few conditions.** The direction is well argued, evidence-backed and on-brief. The owner-decision rows, token values and source-token counts you cite all match the code. Good call keeping checkout and receipt off the gradient, and good call on the settle seam.

## The fix

Your contrast check only covered `border-dark` on level 1. Computed on every proposed dark surface (WCAG 2.1, colorjs.io), 0.54 fails on dialogs:

| `border-dark` | L1 0.18 | L2 0.215 | L3 0.245 | L4 0.275 |
|---|---|---|---|---|
| 0.54 (proposed) | 3.72 | 3.46 | 3.21 | **2.93 ✗** |
| 0.56 | 4.04 | 3.77 | 3.49 | 3.19 ✓ |

Use **0.56** for dark `border-dark`, unless you find a reason to change a surface instead. From now on, check every text, control and status pair against **all** surface levels it can sit on, not just level 1.

## Rulings on the open questions

Record these in a new file, `docs/design-system/DECISIONS.md`: one row per question, with the date and "director ruling, pending Hckerson sign-off" where marked. Don't edit `frontend/docs/owner-decisions.md`: that's Hckerson's record.

| Q | Ruling |
|---|---|
| Q1 Port fidelity vs restyle | **Approved as you recommend**: shared tokens decide surface, depth, radius, border and type; each source keeps structure, behaviour, copy and anatomy, and source-named tokens become aliases. **Pending Hckerson sign-off:** row 48 shows he cares a lot about this, so the alias approach must mean nothing breaks and nothing is removed. |
| Q2 `/design` page | **Approved**: dev-only, `notFound()` in production, `noindex`, not in the sitemap, labelled example values only. Pending Hckerson sign-off (row 45). |
| Q3 Typography | **Approved**: keep Plex, normal width, weight 500 for display/h1/h2, size-specific tracking, `display`, `lead-pair` and `stat` roles. No Geist and no second face. |
| Q4 Gradient light | **Approved**: landing only. Checkout gets the seam and layout, the receipt stays paper. |
| Q5 Dashboards dark-only | **Approved**: dark-first tuning, both themes kept, system default kept. |
| Q6 Dark border | **Approved**: `border` 0.235, with `border-dark` 0.56 (the fix above). |
| Q7 Card radius | **Approved**: 16 px dashboard, 20 px public, 20 px dialogs. Auth cards follow the public value. Pending Hckerson sign-off (row 47). |
| Q8 Instant menus | **Approved for dashboard menus and the command palette only.** Public popovers and selects keep the `popover` preset. |
| Q9 Sample data marker | **Approved, limited**: one small dev-only "Sample data" badge, rendered from a shared layout when `samplesOn()` is true. Don't touch `lib/data/` or any price logic. This goes in Phase 3, not Phase 2. |
| Q10 Landing brand row | **Approved for the landing only** (mark plus wordmark linking home, no nav). Phase 4. Pending Hckerson sign-off (row 29). |

## Phase 2: tokens (go)

Scope: `frontend/styles/tokens.css` and `frontend/styles/globals.css`, plus `lib/site/fonts.ts` only if needed. **No component files** in this phase, except a one-line change where a token rename forces it; list every such file.

1. Apply sections 4a–4g of `DIRECTION.md` with the fix above: neutrals and surfaces for both themes, `surface-3` and `surface-4`, `highlight-edge`, the five depth levels (`--depth-N-shadow`, `-border`, `-highlight`), the radii ladder, the type tokens, the two spacing tokens and the motion presets.
2. **Aliases, not deletions.** Every existing token name keeps working. Point each source-named shadow and radius token at the nearest shared level, and add a comment in `tokens.css` mapping each alias to its level. Run a search to prove no `var(--…)` in the codebase points at a name that no longer exists.
3. **Contrast:** check every text, control-boundary and status pair against every surface level, in both themes. Put the full table in the report. Re-run the dataviz six-checks on the chart palette against the new card surfaces.
4. **Verify the app:** run `npm run type-check`, `npm run lint` and `npm test`. Screenshot the same 8 routes in light and dark at 1440 px into `docs/design-system/refs/phase-2/`, and put before and after side by side for at least the landing, checkout, receipt and users pages. Then check 390 px for checkout and receipt.
5. **Commit:** commit Phase 2 as **one** commit on `cage4d/design-system`, so it can be reverted in one step. No Claude attribution lines. Don't push.
6. Write `docs/design-system/phase-2-report.md` and stop.

## Timing

The hackathon deadline is **15 Dec 23:59 UTC**, and the submission deploys from Hckerson's branch, so none of this ships unless he merges it. Phase 2 is the only phase small and reversible enough to offer him before the deadline. Phases 3–5 come after unless I say otherwise. Keep Phase 2 tight: no extras.

## Note for Phase 4, so you plan with it

When you run `wow-web`, the concept is already chosen: the **settle seam**. Don't let the skill invent a new world. Its first-impression moment is the landing opening, and its earned moment is the receipt's PAID stamp on a closed seam.
