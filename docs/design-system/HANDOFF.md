# Design system hand-off

For Hckerson. Branch `cage4d/design-system`, 39 commits on top of `hckerson/development` at `a4e443e`. It merges cleanly: `git merge-tree --write-tree origin/hckerson/development HEAD` reports no conflicts. `npm run build`, `type-check`, `lint` and `test` (359) pass. Nothing touches how prices are calculated or how payment is decided.

## What changed and where

| Area | Commits | Where |
|---|---|---|
| Tokens | `07ec240` | `styles/tokens.css`, `styles/globals.css`: one set of surface, depth, radius and type tokens; the old source-named tokens are kept as aliases |
| `components/ui` wrappers | `322169c` `99792a6` `7aa3ad0` `61ba037` `3479438` `8706460` | Button, inputs, surfaces, floating layers, status tags and avatar built on the shared tokens. Links styled as buttons render a plain `<a>` (fixes a hydration error) |
| Dev tooling | `cce2939` `dd29c39` | "Sample data" badge and dashboard surface scope, dev-only `/design` page |
| Loading and motion | `981ab65` `0ead767` | Skeletons, the four settle-seam moments |
| Preview | `b00f3c0` | Hero band and the holdings list |
| Checkout | `419ba3c` | Calmer layout, with the seam as the stepper |
| Receipt | `d1c834b` | Paper sheet, stamp on a closed seam |
| Auth | `035381e` `1df3536` | Centred card; wallet-only sign-in |
| Illustrations | `4719060` | `components/illustration/`, `ILLUSTRATION.md`, gallery on `/design` |
| Landing | `fc093df` `5528e7d` `014975b` `fe7f725` `f672fed` `6d65bdd` `450b2c9` and Phase 4c/4d (`d060ea4` … `87a2f1e`) | Multi-section landing on a navy stage: hero stage, how it works, token safety, features, receipt, fact band, create form with share panel, preview band, closing CTA, scroll conduit |
| Footer, copy | `2bf321f` `2301dae` | Only links that go somewhere, newsletter removed; unused `INVOICE_COPY` keys dropped |
| Decisions | `e9378d2` | `DECISIONS.md` Q1–Q13 |

The phase reports (`phase-3-report.md` … `phase-4d-report.md`) have the detail, checks and measurements for each step.

## For your sign-off

- **Q1:** one restyled system. The shared tokens decide surface, depth, radius, border and type, while each page keeps its structure, behaviour and copy. This is how every component looks now.
- **Q2:** the `/design` showcase. It's dev-only: `notFound()` in production (checked: 404 on `next start`), `noindex`, not in the sitemap, and it shows only labelled example values.
- **Q7:** card radius. 16 px on the dashboard, 20 px on public pages and dialogs; auth cards follow the public value.

Q10–Q13 are already approved.

## Two commits to look at separately

- **`1df3536` — wallet-only auth.** Removes email sign-in and register.
- **`cce2939` — sample-data badge and dashboard surface scope.** Adds the dev-only "Sample data" badge and the scope that gives dashboard surfaces their own values. The badge is absent in production.

## How to try it

```bash
git fetch origin && git switch cage4d/design-system
cd frontend && npm install && npm run dev
```

Without the backend on :5000 the create form shows its no-live-rate state. Public pages and the dashboard render with labelled sample data in dev only.

## Known issues, not fixed here

These behave the same on `a4e443e`.

- **`/pay/<id>` and `/receipt/<id>` while the backend is down.**
  - Production: they show their own error state ("This bill didn't load", "We couldn't load this receipt"), but with status 500 and React error #441 in the console.
  - Dev: the overlay shows 2 issues for non-sample ids. A `fetch failed` escapes the route's error handling, and the client re-render then warns "Encountered a script tag" about the root layout's inline theme script.
  - Catching the fetch failure in the route would fix both.
- **Build warning.** `lib/brand/token-colors.ts` reads `tokens.css` with `readFileSync(process.cwd() …)`, so Turbopack traces the whole project into the server output (4 warnings; the build still passes). Scoping the path or adding `/*turbopackIgnore: true*/` would clear it.
- **First-load JS for `/` is 459 kB** transferred, 1.4 MB decoded. Upstream is already 445 kB. The largest pieces are Solana web3/`buffer` (91 kB), React DOM, `motion` (52 kB) and `zod` (32 kB).
