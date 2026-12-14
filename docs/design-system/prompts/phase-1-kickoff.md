# AnyPay premium design system: kickoff prompt (restart)

Paste everything below the line into a new Claude Code session opened in `/home/cage4d/Codebase/anypay`. This version restarts the work from Phase 1. A first attempt ran on 14 Dec without four of the skills; its files get archived, not reused.

---

You are building a premium design system for AnyPay, a Solana payments app (Next.js 16, React, `motion`, CSS tokens). The direction comes from two reference recordings: **Linear** and **Stripe**. You do the work in phases. After each phase you stop, write a short report, and wait for approval before starting the next. A separate director session reviews your reports.

## 0. Before anything else: load the skills

Load every skill below with the Skill tool at the start of this session, before reading code, so the later phases already have them. Read each one's instructions in full.

Design and polish:
- `emil-design-eng`: interaction polish, press/hover states, popover origins, tooltip timing
- `apple-design`: calm, physical motion and restraint
- `wow-web`: premium signature moments. Use only in phase 4, and only on the moments listed there
- `reference-design-system`: building a system from reference screenshots or recordings (phase 1)
- `design-system`: auditing naming and hard-coded values, documenting components
- `design-critique`: structured design review (phases 1 and 5)

Motion:
- `animate`, `choreograph`, `animation-vocabulary`, `animation-performance`, `find-animation-opportunities`, `improve-animations`

Quality:
- `fix-layout-shift`, `break-ui`, `mobile-native`, `dataviz`, `accessibility-review`

That's 17 skills, and all of them are available to Claude Code sessions on this machine (`dataviz` is built in; the rest are in `~/.claude/skills`). In your first message, list which ones loaded. If any fails to load, stop and tell me which one before doing anything else. Don't carry on without it, and don't make up its contents.

## 1. Where to work

- Folder: `/home/cage4d/Codebase/anypay`. Work here directly, with no separate worktree or folder.
- Branch: `cage4d/design-system` already exists and is checked out. It was made from `origin/hckerson/development` and has no upstream on purpose, so a plain `git push` can't land on hckerson's branch. Nothing is committed on it yet. Run `git fetch origin` and say if `origin/hckerson/development` has moved past it; don't rebase without asking.
- Dependencies are already installed in `frontend/node_modules`. An untracked `frontend/package-lock.json` came from that install: leave it uncommitted.
- `stash@{0}` holds the owner's old local frontend edits: don't pop, apply or drop it.
- **Archive the first attempt before you start:** move `docs/design-system/DIRECTION.md`, `docs/design-system/phase-1-report.md` and `docs/design-system/refs/` into `docs/design-system/_attempt-1/`. Don't read them while doing Phase 1: form your own view first. Once your draft is written, you may compare it with attempt 1 and note in your report where you agree or differ. It found two clashes with owner decisions; they're listed in Phase 1 below so you handle them either way.
- Dev server: a dev server from the earlier session may still be listening on port 3100. If `curl -s -o /dev/null -w "%{http_code}" http://localhost:3100/` returns 200, use it. Otherwise start your own with `cd frontend && npx next dev -p 3100`. Dev mode turns on built-in sample data and signs you in as an admin, so every page renders without the backend.
- Never commit to `main`, `staging` or `hckerson/development`, and never push without asking me. Hckerson owns the frontend and is changing it in parallel, so keep your changes in tokens, `components/ui`, `components/patterns` and a new showcase page wherever you can, and don't restructure pages or data logic.
- Commit messages: no Claude co-author or attribution lines.

## 2. Read the existing design first

- `frontend/docs/brief.md`: the visual brief. Tone is "calm and trustworthy, money-handling. Never casino, never degen." Each colour hue has one job (blue = action, green = success, amber = warning, red = error, violet = info, teal/orange/purple = chart series only). Keep both rules.
- `frontend/docs/owner-decisions.md`: decisions already made. Don't reverse one without flagging it.
- `frontend/styles/tokens.css` (510 lines: 173 colour, 62 shadow, 23 duration, 13 timing tokens) and `frontend/styles/globals.css`.
- `frontend/components/ui`, `components/patterns`, `components/brand`. Note the duplicates, e.g. `button`, `karaui-button` and `ndeko-button`.
- Fonts: IBM Plex Sans and Plex Mono.

## 3. The reference recordings

- Linear: `/mnt/c/Users/MY PC/Videos/linear_site_ref.mp4` (45 s, 1918×1020, 30 fps)
- Stripe: `/mnt/c/Users/MY PC/Videos/stripe_ref.mp4` (63 s, 1918×1026, 30 fps)

Pull frames out with ffmpeg into your scratchpad, not the repo: one frame per second, plus scene-change frames (`-vf "select='gt(scene,0.3)'" -vsync vfr`). Look at them with the Read tool. For motion, also take short bursts at 10–15 fps around transitions so you can judge easing and duration.

Take **principles**, not assets: type scale and rhythm, how surfaces and borders create depth, grey and neutral handling, density, how gradients and light are used, motion curves and timing, and how much is going on per screen. Don't copy their logos, illustrations, product imagery, copy or signature graphics. AnyPay has to look like its own product, not a Linear or Stripe clone. The hackathon rules also penalise looking like someone else's template.

## 4. Phases

### Phase 1: Direction (do this now)

Run `reference-design-system` on the frames from both recordings to drive this phase, and use `design-critique` on screenshots of the current app to say what's holding it back today. Both skills include steps that ask the owner questions, but the owner isn't watching this session: answer those steps yourself with a recommendation, and put each one in the open questions (item 7) instead of waiting.

Deliver `docs/design-system/DIRECTION.md` containing:
1. What to take from Linear and what to take from Stripe, by category: typography, colour and neutrals, surfaces and depth, borders, radii, spacing and density, layout rhythm, motion, imagery and texture. Cite the frame (file name and timestamp) behind each point, and save the key frames under `docs/design-system/refs/`.
2. How that maps onto AnyPay. My suggestion is Linear's precision and dark surfaces for the dashboards, and Stripe's light, generous, gradient-lit public pages for landing, checkout and receipt. Confirm or argue against it.
3. A typography proposal: keep Plex, or a named replacement or display pairing, with its licence and a `next/font` loading plan.
4. Proposed token changes as a table (current → proposed → why). Don't edit `tokens.css` yet.
5. One signature material or idea that's AnyPay's own.
6. The asset list: what exists, what's needed, where it comes from.
7. Open questions for the owner, each with a recommended answer. Include these two known clashes with `owner-decisions.md`:
   - Restyling every component from shared tokens goes against the earlier rule that each ported source keeps its look exactly as the source has it.
   - Owner decision 45 says "No component specimen page from now on", which clashes with Phase 3's `/design` showcase page. A dev-only route that 404s in production is one option.

Then stop and report.

### Phase 2: Tokens (after approval)
- Typography, the neutral ramp and surfaces for each elevation level in light and dark, about 5 depth levels (shadow plus border plus highlight), consolidated radii and spacing, named motion presets on top of the existing durations.
- Keep every token name that's already in use working, or migrate every place that uses it.
- Check contrast in both themes. The brief's chart colours were validated with the dataviz check; re-run it if they change.

### Phase 3: Components
- Merge the duplicate buttons, inputs and avatars into one of each, and restyle all of `components/ui` and `components/patterns` from the tokens.
- Use `emil-design-eng` and `animate` for states and motion.
- Build a `/design` showcase page that shows every component and state. Use clearly labelled example values. Never show made-up prices or market data.

### Phase 4: Signature moments
Use `wow-web` and `choreograph`, on these moments only:
- the landing page's opening moment
- the checkout's step-by-step flow
- the receipt's "Paid" stamp
- the price-hold countdown

No WebGL or 3D: CSS, SVG and `motion` only. Respect reduced motion. Then run `animation-performance` and `fix-layout-shift`.

### Phase 5: Review
- `design-critique` and `accessibility-review` (contrast, focus, keyboard, screen-reader announcements).
- `break-ui` with long names and large amounts, and `mobile-native` on phone widths.
- Screenshots of every page in light and dark.

## 5. Rules that apply to every phase

- No mocked or fake prices anywhere, demos and showcase pages included (hackathon disqualification rule).
- The "Powered by CoinGecko API" and GeckoTerminal logos in `public/brand/` stay exactly as they are (brand-kit files).
- The frontend never calculates prices or decides what's paid. Don't touch that logic.
- Dashboards stay compact (body 14px, 36px controls, 44px rows). Public pages may breathe more.
- Hard deadline for the hackathon: 15 Dec 2026, 23:59 UTC. Don't leave a page broken at the end of a phase. Each phase should leave the app working.

## 6. Reporting

At the end of each phase, write `docs/design-system/phase-N-report.md`:
- what you did
- what you decided and why
- what's still open
- screenshots or frame references

Then stop and ask for approval. Keep the chat summary short: the report file is what the director reviews.
