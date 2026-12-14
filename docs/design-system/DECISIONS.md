# Design system decisions

Rulings on the open questions in [`DIRECTION.md`](DIRECTION.md) §7. Source: the director's Phase 1 review (`prompts/phase-2-go.md`). This file is the design pass's own record. Hckerson's record, `frontend/docs/owner-decisions.md`, is not edited from here. Rows marked "pending Hckerson sign-off" reverse or bend a row in his file and need his OK before they ship.

| Q | Date | Question | Ruling | Status | Owner rows touched | Applied in |
| --- | --- | --- | --- | --- | --- | --- |
| Fix | 2026-12-14 | Dark `border-dark` 0.54 fails 3:1 on dialogs (2.93:1 on surface-4) | Dark `border-dark` 0.56 (3.19:1 on surface-4, 4.26:1 on the page). Every text, control and status pair is checked against every surface level from now on | Director ruling | 23–27, 89 (border family) | Phase 2, `tokens.css` |
| Q1 | 2026-12-14 | Port fidelity vs one restyled system | Shared tokens decide surface, depth, radius, border and type. Each source keeps structure, behaviour, copy and anatomy. Source-named tokens become aliases of the shared levels: nothing breaks and nothing is removed | Director ruling, **pending Hckerson sign-off** | 20, 21, 48; brief TOK-B10, TOK-B11 | Phase 2 (aliases), Phase 3 (components) |
| Q2 | 2026-12-14 | `/design` showcase vs "no component specimen page" | Dev-only route: `notFound()` in production, `noindex`, not in the sitemap, labelled example values only | Director ruling, **pending Hckerson sign-off** | 45 | Phase 3 |
| Q3 | 2026-12-14 | Typography | Keep Plex Sans and Mono. Normal width, weight 500 for display/h1/h2, size-specific tracking, `display`, `lead-pair` and `stat` roles. No Geist, no second face | Director ruling | 2 (kept) | Phase 2, `tokens.css` + `globals.css` |
| Q4 | 2026-12-14 | Where the gradient light goes | Landing only. Checkout gets the seam and the layout; the receipt stays paper | Director ruling | — | Phase 4 |
| Q5 | 2026-12-14 | Dashboards dark-only? | Dark-first tuning. Both themes kept, system default kept | Director ruling | 1 (kept) | Phase 2 |
| Q6 | 2026-12-14 | Dark border lightness | `border` 0.235 on the 0.145 page (1.19:1), with `border-dark` 0.56 (the fix above) | Director ruling | 23–27, 89 | Phase 2, `tokens.css` |
| Q7 | 2026-12-14 | Card radius | 16 px dashboard, 20 px public, 20 px dialogs. Auth cards follow the public value | Director ruling, **pending Hckerson sign-off** | 47 ("auth cards keep 24px") | Phase 2, `tokens.css` |
| Q8 | 2026-12-14 | Instant menus | Approved for dashboard menus and the command palette only. Public popovers and selects keep the `popover` preset | Director ruling | Ported motion (under Q1) | Phase 2 (preset tokens), Phase 3 (wiring) |
| Q9 | 2026-12-14 | Unlabelled sample data in dev | One small dev-only "Sample data" badge from a shared layout when `samplesOn()` is true. No change to `lib/data/` or any price logic | Director ruling, limited | — | Phase 3 |
| Q10 | 2026-12-14 | Landing brand row | Landing only: mark plus wordmark linking home, no nav | Approved, Hckerson signed off (layout control handed to owner, 14 Dec) | 29 | Phase 4 |
| Q11 | 2026-12-14 | Phase 4 expanded to page layouts | Page composition is restyled per `DIRECTION.md` §2 in `components/sections`, layout-shaping `components/features`, `components/layout` and their `lib/ui` strings. Composition, classes, spacing, type roles and surfaces only; behaviour, hooks, `lib/` logic, data, prices, routes, forms and `aria-*` stay as they are (aria may be added to). Every element stays on the page. One commit per page | Approved, Hckerson signed off (layout control handed to owner, 14 Dec) | Section layout (owner files) | Phase 4 |
| Q12 | 2026-12-14 | Illustrations and a multi-section landing | Approved by the owner (layout control handed over by Hckerson). One illustration system, "ledger light" (`ILLUSTRATION.md`): fine-line isometric drawings of the product's own shapes, theme tokens only, action blue as the one accent, status colours only for status. Reverses the "no illustrations" lines in `DIRECTION.md` §1 and §6, which stay in place marked superseded. The landing becomes a multi-section page on a navy hero stage, with true claims from the README only | Owner approved | 29 (landing extent) | Phase 4b |

## Standing rules from the review

- Check every text, control-boundary and status pair against **all** surface levels it can sit on, in both themes, not just level 1.
- Phase 4's `wow-web` concept is fixed: the **settle seam**. The first-impression moment is the landing opening, and the earned moment is the receipt's PAID stamp on a closed seam.
