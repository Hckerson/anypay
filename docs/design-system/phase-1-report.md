# Phase 1 report: direction (restart)

**Status:** done, waiting for approval. Nothing in `frontend/` was changed and nothing is committed. Deliverable: [`DIRECTION.md`](DIRECTION.md).

## What I did

**Setup**
- Loaded all 17 skills with the Skill tool before reading any code. None failed.
- Ran `git fetch origin`: `origin/hckerson/development` is still at `a4e443e`, the same commit as `cage4d/design-system`, so it hasn't moved.
- Moved attempt 1's `DIRECTION.md`, `phase-1-report.md` and `refs/` into `_attempt-1/` without reading them.
- Started the dev server on `:3100` (nothing was listening).
- Left `stash@{0}` and `frontend/package-lock.json` alone.

**Reference recordings**
- Extracted 1 fps frames (46 Linear, 63 Stripe) and scene-change frames (`gt(scene,0.3)`: 2 Linear, 7 Stripe; both recordings are mostly continuous scroll).
- Built labelled contact sheets, full-resolution crops and 15 fps bursts around the menu transitions.
- Sampled pixel values for page, panel, hairline, ink and section colours. All of this was done in the scratchpad.

**Skills used**
- `reference-design-system` drove the study: a frame per point, signature moves, assets not copied, and its quiz steps answered with recommendations in Q1–Q10.
- `design-critique` ran on screenshots of all 8 routes in light and dark at 1440 px (`refs/current/`).
- `design-system` (audit counts), `dataviz` (chart re-validation flagged), `wow-web` (texture and data rules, avoid-list) and the motion skills (preset table) informed the proposals.

**Contrast**
- Every proposed text, border and focus pair was computed with colorjs.io (WCAG 2.1). The table is below.

**Saved to `refs/`** (3.4 MB)
- 16 key frames, 3 motion bursts and 10 contact sheets.
- 16 current-app screenshots.

## Design critique of the current app (summary)

| Finding | Severity | Evidence | Direction fix |
| --- | --- | --- | --- |
| No brand or way home on landing and checkout (header deleted, row 29) | 🟡 | `current/home-light.jpg`, `pay-light.jpg` | Q10: minimal brand row on landing |
| Landing hero is a form with a heading, and the left column is empty below the fold line | 🟡 | `current/home-light.jpg` | Stripe layout: product in use beside the claim; seam moment |
| Narrowed 600 display reads heavy and cramped | 🟢 | `current/home-light.jpg` | Item 3: wdth 100, weight 500, size tracking |
| Checkout right column floats: the hand-off card starts 240 px down, and the QR appears twice on one screen | 🟡 | `current/pay-light.jpg` | Phase 4 checkout flow (layout stays Hckerson's; flagged, not changed) |
| 24 px corners on dense tables and rows read soft and consumer-ish | 🟢 | `current/users-dark.jpg` | Q7 |
| Dark surfaces are told apart by fill only and read flat; no top highlight | 🟢 | `current/users-dark.jpg`, `stats-dark.jpg` | 4a/4c depth levels |
| Dev sample receipt shows a rate with no "sample" label | 🟡 | `current/receipt-light.jpg` | Q9 |
| **Works well:** money uses tabular figures; status always has a word; token discipline is strong (0 hex or rgb literals in components, 5 arbitrary px values); the stats chart labels its sample data | — | `current/stats-dark.jpg` | Keep |

The critique's main point: **the app doesn't look premium because each surface carries its source's own depth and corner, not because something is missing.** It has 62 shadow tokens, 77 tokens named after a source and three button families (`button` used in 30 files, `ndeko-button` in 15, `karaui-button` in 3).

## What I decided, and why

- **Mapping:** Linear for dashboards and Stripe's layout for public pages. The gradient light goes on the landing only. Checkout keeps text on solid surfaces because it runs in wallet browsers, often dark. The receipt stays paper. Dashboards get dark-first tuning, not dark-only.
- **Type:** keep Plex (owner row 2, ₦, OFL). Change the display setting, not the face.
- **Depth:**
  - Dark: depth by edge plus a 4% top highlight, as Linear does (measured hairline 1.19:1).
  - Light: white paper on a near-white field with soft shadow, as Stripe does.
  - Five levels replace 62 shadow tokens.
- **Borders:** quieter in dark (0.235 on a 0.145 page, 1.19:1, against 1.27:1 today). That follows owner rows 23–27 and 89, which in dark asked for *less* bright borders.
- **Signature:** the **settle seam**, the "pieces become one" mark turned into a hairline that joins as money settles. It is CSS and SVG only, and it is the thread through all four Phase 4 moments.
- **Motion:** no new timings. Nine named presets on the existing durations. Dashboard menus open instantly (Linear), and content swaps inside one panel (Stripe).

## Contrast of proposed values (computed)

| Pair | Ratio |
| --- | --- |
| Dark: text / page 0.145 | 17.11 |
| Dark: text-secondary / page | 10.60 |
| Dark: text-muted / page | 7.41 |
| Dark: text-muted / level 2 (0.215) | 6.56 |
| Dark: text-muted / level 4 (0.275) | 5.55 |
| Dark: border 0.235 / page (decorative) | 1.19 |
| Dark: border-dark / level 1 (control boundary, needs 3:1) | 3.72 |
| Dark: primary link / page | 7.94 |
| Dark: focus / page | 8.55 |
| Light: text 0.2 0.02 258 / page 0.985 | 17.34 |
| Light: text-secondary 0.45 0.03 / page | 7.12 |
| Light: text-muted / muted 0.955 | 5.73 |
| Light: primary / page | 5.90 |
| Light: border-dark / white paper | 3.94 |
| Light: focus / page | 4.78 |

**Reference measurements:**
- Linear hairline 1.19:1, panel edge 1.40:1, panel fill 1.07:1.
- Stripe secondary `#456687` on white 5.99:1.

Status and chart colours are not re-checked yet. That is Phase 2, against the final surfaces, and it includes a dataviz validator re-run.

## Compared with attempt 1 (read after this draft was written)

**Same conclusions:**
- Keep Plex and change the display setting.
- Five depth levels.
- Q1: shared tokens for visuals, sources keep structure and behaviour.
- Q2: a dev-only `/design` route that 404s in production.
- No Stripe gradient palette.
- The signature idea: attempt 1's "Settle line" and my "settle seam" are the same concept. I reached it independently because the brand brief's "pieces become one" motif points there. That convergence is a reason to trust it.

**Differences:**
- **Borders:** attempt 1 read rows 23–27 and 89 as "the owner rejected faint edges". I read row 27 ("my issue is that it is light, and you are makeing it lighter", said about the dark theme) and row 89 (lighter light border) as the owner wanting *quieter* borders. So I adopt Linear's faint hairline and keep the 3:1 `border-dark` for controls.
- **Theme default:** attempt 1 proposed first-visit defaults (dark dashboards, light public). I recommend keeping the system default and only tuning dark first, to avoid two theme defaults in one app.
- **Page lightness:** 0.155 (attempt 1) vs 0.145 (mine, nearer Linear's measured 0.137). The contrast holds either way.
- **Evidence:** attempt 1 left contrast for Phase 2. I computed it now and measured the reference pixels.
- **Additions:** I add Q9 (an unlabelled dev sample rate), Q10 (no brand mark on public pages) and the radius change against row 47 (Q7).

## Still open

DIRECTION §7 has ten questions. These block Phase 2:
- **Q1:** port-fidelity rule vs shared restyle. It is the biggest, and it needs a new owner row.
- **Q2:** `/design` vs row 45.
- **Q6 and Q7:** border lightness and card radius, because both reverse earlier rows.

I'm working on the recommended answer for every question in the meantime.

## Not verified

- ₦ coverage for the named alternative display face, Geist. Not recommended anyway.
- Pixel samples come from compressed video, so they are within a few units, not exact.
- Mobile widths of the current app were not screenshotted in this phase (Phase 5 covers 390 px).

## Frame references

- **Linear:** `refs/linear/` at 0.5, 2, 5, 12, 21, 28.5, 31 and 41 s; menu burst 0.6–1.6 s; 4 contact sheets.
- **Stripe:** `refs/stripe/` at 0.5, 4, 10.5, 17.5, 26, 33, 40 and 46.5 s; menu open 1.5–2.5 s; menu switch 2.9–3.9 s; 6 contact sheets.
- **Current app:** `refs/current/`, 8 routes × light and dark.
