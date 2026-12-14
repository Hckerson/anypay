# Phase 1 report: direction

**Status:** done and waiting for approval. Nothing in `frontend/` has changed.

## What I did

**Branch and setup**
- Created branch `cage4d/design-system` from `origin/hckerson/development` (`a4e443e`).
- Removed its upstream, so a bare `git push` can't land on hckerson's branch.
- `stash@{0}` is untouched.
- `npm install --ignore-scripts` completed. It added 2 packages and removed 10.
- The dev server is running on `:3100`.

**Skills**
- Loaded: `emil-design-eng`, `apple-design`, `animate`, `choreograph`, `animation-vocabulary`, `animation-performance`, `find-animation-opportunities`, `improve-animations`, `fix-layout-shift`, `break-ui`, `mobile-native`, `dataviz`.
- Not available in this session: `wow-web`, `reference-design-system`, `design-system`, `design-critique`. I did not substitute or invent their contents.

**Reading**
- Read `frontend/docs/brief.md`, all 89 rows of `owner-decisions.md`, `tokens.css`, the outline of `globals.css`, the component folders and the font loading.
- Counted how the tokens and components are made up. These numbers support the diagnosis in DIRECTION §0.

**Reference recordings**
- Extracted 1 fps frames from both: 46 from Linear and 63 from Stripe.
- Extracted scene-change frames. There are few, because both recordings are mostly continuous scrolling.
- Extracted 12–15 fps bursts around the menu opens and 1 fps over Stripe's hero drift.
- Sampled surface and accent colours from the frames.
- Saved 14 key frames to `refs/` (1.1 MB).

**Current app**
- Screenshotted landing, checkout, receipt, dashboard and stats in light and dark: `refs/anypay-current-2026-12-14.jpg`.

**Output**
- Wrote `DIRECTION.md`, covering all seven items the kickoff asked for.

## What I decided, and why

- **The main finding:** the app doesn't look premium because it is made of about 15 sources that each keep their own depth, radius and motion. The evidence:
  - 74 tokens are named after a source.
  - There are 49 shadow tokens.
  - Components use 12 different radius classes.
- **The fix is consolidation:** one 5-level elevation scale, 6 radii, a 12-step neutral ramp and named motion presets. New effects aren't the fix.
- **Themes:** I agreed with the "dark dashboards, light public pages" mapping, but as the *designed-first default* rather than a forced theme. Users can already switch theme (owner rows 12 and 62).
- **Typeface:** keep Plex. It is owner row 2, it has ₦, tabular figures and a width axis, and a typeface swap the day before the deadline risks layout shift. The premium feel comes from a new display role (weight 500, −0.03em), tracking that varies by size, two-tone headings, and light-weight hero figures.
- **Signature: the Settle line.** It is the brand's existing "pieces become one" motif turned into a material: a segmented hairline that joins when money settles. It ties the checkout progress, the countdown (the existing segment-meter), the receipt and the landing hero together. It needs only CSS and SVG and works in print and under reduced motion.
- **What we don't take:** Stripe's rainbow ribbon and indigo, Linear's lime, logo walls, looping ambient motion, and Linear's very faint control edges. The owner has already rejected light borders (rows 23–27, 89).

## What's still open

DIRECTION §7 lists ten questions. Four of them block Phase 2:

- **Q1** (biggest): restyling everything from shared tokens contradicts the owner's port-fidelity rules (TOK-B10/B11, rows 19–21, 48). Phases 2–3 need a new owner row allowing the visual values to move onto the shared tokens.
- **Q2:** the kickoff's `/design` showcase conflicts with owner row 45, "No component specimen page from now on". My proposal is a dev-only route that 404s in production.
- **Q4:** whether example amounts can appear on the landing page under the no-fake-prices rule.
- **Q5:** dark page lightness, 0.17 → 0.155.

## Not verified

- **Colours:** values sampled from the video are approximate because of compression. No contrast has been calculated yet; that happens in Phase 2, against the real tokens.
- **Other typefaces:** I didn't check ₦ coverage for the alternatives (Inter, Geist, Instrument Sans).

## Frame references

All are in `refs/`. Each point in DIRECTION cites its frame.

- **Linear:** 1s, 5s, 9s, 12s, 21s, 28s, plus a 15 fps menu burst from 0.9 to 2.1s.
- **Stripe:** 0s, 3s, 10s, 17s, 33s, 39s, plus a 12 fps menu burst from 2.0 to 3.6s.
