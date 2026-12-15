# Phase 4d report: ship

Branch `cage4d/design-system`, not pushed. `origin/hckerson/development` was `a4e443e` at the start and again before the docs commit.

## Visual fixes (`87a2f1e`)

- **Hero bleed (ruling 2):**
  - The stage keeps its size cap but is anchored past the right edge of the viewport by 8vw, so the bill card bleeds at every width. Measured overshoot past the viewport edge:

    | Width | 1024 | 1280 | 1440 | 1920 | 2560 |
    |---|---|---|---|---|---|
    | Card overshoot | 32 px | 40 px | 45 px | 73 px | 125 px |

  - The tick stays on screen at every width.
  - No horizontal scroll, the stage stays at least 49 px clear of the headline, and its height holds at 705 px from 1920 up.
- **Share illustration:** the viewBox widens from 380 to 412. "Solana Pay QR" now ends 13 px inside the stage (11 px at 390).
- **How-it-works heading:** "One bill" is joined by a non-breaking space, so it now breaks as "Three steps. One bill, / settled in USDC."

## Production build

- I stopped the director's dev server on 3100 first, since it shares `frontend/.next`.
- `npm run build` passes: compiled in 12.3 s, types and lint clean, 13 static pages generated.
- 4 warnings, all from upstream's `lib/brand/token-colors.ts` (`d5d9d9f`). A `readFileSync(process.cwd() …)` there makes Turbopack trace the whole project. It's not a build failure, so it isn't fixed here.
- Next 16 no longer prints route sizes, so I measured first-load JS in Chrome against `next start`:

| Route | This branch | Upstream `a4e443e` |
|---|---|---|
| `/` | **459 kB** transferred, 1,417 kB decoded | 445 kB, 1,383 kB |
| `/pay/[id]` | 214 kB, 681 kB | 317 kB, 971 kB |

**Flag:** `/` is over 300 kB, but this branch adds only 14 kB to it. The bulk is Solana web3/`buffer` (91 kB), React DOM (about 71 kB), `motion` (52 kB) and `zod` (32 kB).

## Production checks (`next start -p 3102`)

| Check | Result |
|---|---|
| `/` | 200, renders fully. No hydration warnings. The only console errors are the backend calls to :5000 being refused. |
| `/design` | **404** (Q2 guard) |
| "Sample data" badge | **Absent** on every route checked |
| `/preview` | 200, renders |
| `/receipt/<id>`, `/pay/<id>` | Their own error state ("We couldn't load this receipt", "This bill didn't load. Nothing was charged.") with the app shell intact; no crash. Status 500 and React error #441 in the console, **identical on upstream `a4e443e`**; listed in `HANDOFF.md`. |

I stopped both production servers (3102, and 3103 for the upstream comparison) and restarted the dev server on 3100.

## Merge check

`git merge-tree --write-tree origin/hckerson/development HEAD` exits 0 and prints a single tree id: **no conflicts**.

## Commits

- `87a2f1e`: the visual fixes.
- The docs commit that follows adds `HANDOFF.md` and the Phase 3, 4, 4b, 4c and 4d reports. It is the final commit on the branch; its hash is in the hand-off message.
- Not committed: `viewer/`, `frontend/package-lock.json`, `docs/Long_Tail_Team_Briefing.md` and `prompts/`.
