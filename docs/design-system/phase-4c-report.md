# Phase 4c report: polish

Branch `cage4d/design-system`, 13 commits on top of `450b2c9`, not pushed. `origin/hckerson/development` was `a4e443e` at the start of the phase, before the last commit and again after it. The viewer is `docs/design-system/viewer/phase-4c.html` (not committed).

| Commit | Item | What |
|---|---|---|
| `e9378d2` | Q13 | DECISIONS.md records the owner's landing motion calls (wave and beams behind text, the conduit) as accepted. |
| `8706460` | 1 | Links styled as buttons render a plain `<a>`: the hydration error on every public page is gone. |
| `d060ea4` | 2 | Content no longer depends on scroll-reveal to exist. |
| `040014d` | 3 | The hero illustration becomes the star. |
| `700a130` | 4 | Hero headline on two lines on desktop. |
| `aad98a9` | 5 | The hero gets its own light in dark mode. |
| `4085838` | 6, 7 | One section rhythm; long section intros split into heading plus lead. |
| `d59f54b` | 8 | A lit seam joins under the fact numerals. |
| `ae58d66` | 9 | The share panel holds through the whole create section. |
| `2301dae` | Q3 | Seven `INVOICE_COPY` keys nothing reads are removed. |
| `626357b` | Check | Beams blur once per frame at quarter resolution (fixes a 4b regression found by the 4x CPU check). |
| `1d7fa2c` | Check | Fact labels keep their contrast over the wave (found by the brightest-frame check). |
| `b4f99fe` | Critique | The hero card bleeds clearly past the edge (found by the Stripe comparison). |

`npm run type-check`, `npm run lint` and `npm test` (359 passed) ran before every commit.

## Must fix

### 1. Hydration error

**Cause.** `FooterSocial` is a server component. It rendered `NdekoButton` (a client component) with `nativeButton={false} render={<a … />}`. `NdekoButton` decided whether it was a link by inspecting the `render` element's type:
- On the server, the element was a real `<a>`, so the check found a link and rendered `role="link"`.
- On the client, the element crossed the server/client boundary as a lazy reference, so the same check failed and rendered `role="button"`.

The mismatch threw on hydration on every page with the footer. That's why the overlay showed "1 Issue" on `/`, `/preview`, `/pay`, `/receipt` and `/design` in every before capture at `450b2c9`. The Phase 3 report's "no React warnings" did not hold by then.

**Fix at the source.** `NdekoButton` takes `href`, `target` and `rel` props. With `href` it renders a plain `<a>` carrying the button classes and no button role. The element inspection and its role override are deleted. `FooterSocial` and `WalletNone` pass `href` now.
- `components/ui/ndeko-button.tsx` and `components/features/wallet-none.tsx` are owner files. The change is limited to the link path.

**Check.** The overlay shows no issues and there are no hydration warnings on:
- `/` and `/preview`
- `/pay/4f2c9a1e-…` and `/receipt/9b7e2d4c-…` (the dev sample ids)
- `/design`
- `/dashboard` (it redirects to `/dashboard/users`), `/dashboard/stats`, `/dashboard/users` and `/dashboard/settings`

It also held during the after captures in both themes at 1440 and 390.

### 2. Scroll-reveal blank page

**Before.** `.reveal` elements started at `opacity: 0` in CSS and waited for a scroll-driven animation. Server HTML, no-JS and a `fullPage` capture taken without scrolling all showed empty sections.

**Now:**
- The server-rendered state is the final state. `.reveal` has no hidden style until JavaScript arms it.
- `LandingReveal` waits for hydration and the first scroll. It then arms only the elements that sit entirely below the fold (`data-reveal="armed"`, opacity 0 and 12 px down). An `IntersectionObserver` plays each one once (`shown`, 480 ms ease-out) and stops watching it.
- Nothing above the fold ever animates. Reduced motion skips the arming entirely.

**Check.** I loaded the page and took a Playwright `fullPage: true` capture without scrolling. Every section's content is there; see the viewer, "Full page, no scrolling". After a full scroll, every `.reveal` ends at `shown` with opacity 1.

## Hero

### 3. The illustration is the star

- **Size.** The grid splits evenly at `lg`. The stage starts a step into the gap and is `min(58vw, 60rem)` wide, so it takes 58% of the hero at 1440. The bill card bleeds past the right edge of the viewport, well past the content rail.
  - At 55% the card's corner stopped exactly on the viewport edge and looked like an accidental crop. The critique pass moved it to 58% (`b4f99fe`).
  - No horizontal scroll at 1280, 1440 or 1920. The stage stays at least 50 px clear of the headline.
- **Light:**
  - a radial glow of the stage action blue under the bill card (`HeroGlow`, SVG radial gradient whose stops are styled by `hero-glow-*` utilities)
  - a faint two-layer light field behind the stage that fades into the navy (`hero-light`)
  - a thin rim light on every disc's top edge (`.ill-rim`)
- **Contrast.** On the stage, disc faces mix 22% stage line into the raised navy, sides 12%, the identity tint 34% (was 30%) and marks 70% (was 45%). The discs now read as lit objects rather than dark on navy.
- **Glyphs.** The rotated letters are gone everywhere `IsoDisc` is used, not just in the hero. Each disc carries a geometric mark chosen from its identity index (dot, ring, bar, chevron, diamond or plus), drawn flat on the face in its identity colour (`components/illustration/disc-mark.tsx`, `lib/illustration/marks.ts`).

### 4. Headline

- **1280 px and up:** the headline uses a new `display-hero` step on the type scale (3.5 rem, with the display leading, weight and tracking) and puts one sentence per line: "Ask for an exact amount. / Get paid in USDC." Measured at 1440: 56 px, 2 lines.
- **Below 1280:** it keeps the fluid `display` size with `max-w-[14ch]` and `text-balance` (three balanced lines at 1024, a clean stack at 390).

### 5. Dark-mode hero light

- In dark mode the light field is stronger: 34% and 20%, against 26% and 14% in light.
- A lit hairline runs along the hero's bottom edge (`hero-edge`). It fades in from both ends and peaks right of centre. In dark it has a soft glow. In light it sits at 55% strength with no glow.

Contrast against the brightest pixel of the light field beside the text column:

| Ink | Light | Dark |
|---|---|---|
| Stage ink | 14.3:1 | 14.7:1 |
| Stage ink secondary | 8.8:1 | 9.1:1 |

## Rhythm and type

### 6. Section intros

`LandingIntro` takes `split`. The heading keeps the strong sentence, and the continuation moves into a lead paragraph in `text-secondary` at `text-lg`. In this type scale `text-lg` is 16 px against a 14 px body.

I measured heading lines at 1440 first:

| Section | Lines | Split |
|---|---|---|
| Safety | 4 | Yes, now 2 |
| Features | 3 | No |
| Verified | 3 | No |
| Every other section | 2 or fewer | No |

Features and verified stay single because they're at 3 lines, not past it.

### 7. One section gap

- `--margins-section-gap` is `clamp(4.5rem, 3.386rem + 4.571vw, 7.5rem)`: 72 px at 390, 120 px at 1440. Each section pads half of it on both sides (`--margins-section-pad`).
- Measured, every boundary from how-it-works to the preview band is 120 px at 1440 and 72 px at 390. Before, gaps ran from 96 to 307 px.
- The closing call to action alone takes the full gap on top, giving 180 px and 108 px before it. The hero keeps its own padding.

## Fact band and create

### 8. Fact seam

- Each numeral gets a seam rule inside its `dd`, so the `dl` stays valid. It's the same dashed track and lit line as the how-it-works seam.
- The seams join left to right on the page's scroll timeline, one cell a step behind the last, so the four read as one gesture. The fourth closes when the band reaches about mid-screen.
- With reduced motion, or without scroll-driven animation support, they render joined.
- In a capture taken without scrolling they show their open, dashed state. The numerals are unchanged and always visible.
- The band's `overflow: hidden` made it a scroll container, which froze the seams' `view()` timeline. It now uses `overflow: clip`, which clips the canvas the same way without becoming a scroll container.

### 9. Sticky share panel

- The panel was already `sticky` at `450b2c9`, but only inside the form's grid row, so it let go after about 350 px.
- The section intro now sits in the left column with the form. The panel holds from the section heading to the end of the form, about 510 px at 1440, 80 px from the top (header height plus `gaps-xl`, no magic number).
- Phones keep the order heading, form, share panel.
- `InvoiceCreate` is untouched.

## Found by the checks

- **Beams at 4x CPU (`626357b`).** The closing CTA's beams set a 26 px canvas blur and painted 26 beams through it at full resolution, so every frame ran 26 large blurs. At 4x throttle a frame took about 1.4 s whenever the band was on screen. This came in with `f672fed` in 4b.
  - The beams are now drawn sharp into a quarter-resolution buffer and blurred once (6.5 px) into the visible canvas. That canvas's backing store is also a quarter size, and CSS scales it up.
  - Blur and additive blending are both linear, so the image matches.
  - A full scroll at 4x now runs at a 16.7 ms median, with a worst frame of 33.5 ms at 1440 and 16.8 ms at 390.
- **Fact labels over the wave (`1d7fa2c`).** Measured against the brightest of twelve frames, a glow dot under a fact label dropped it to about 1.5:1.
  - Each fact cell now sits on stage navy at 80%. The wave still shows through as texture and runs freely in the band's padding.
  - The labels now hold 4.9:1 (light) and 5.2:1 (dark); the numerals 7.9:1 and 8.4:1.
- **`INVOICE_COPY` (Q3).** Removed `lead`, `previewLink`, `mainnetChecking`, `titleLead`, `titleRest`, `howTitle` and `how`. Every import of the object reads named keys, and none of these seven is read. The file was already off Prettier at HEAD, so the diff is 11 deletions with no reformatting.

## Checks

| Check | Result |
|---|---|
| Dev overlay, hydration | No issues and no warnings on all public and dashboard routes listed under item 1 |
| Cold-load CLS (Slow 4G, 4x CPU, cache off) | 0.0000 at 390 and 1440, no shifts (run again after the final hero change) |
| Full scroll at 4x CPU | Median 16.7 ms; worst frame 33.5 ms (1440), 16.8 ms (390) |
| Canvases off-screen or tab hidden | 0 draw calls; the loops stop on `IntersectionObserver` and `visibilitychange` |
| Hero text over its light field | Secondary 8.8:1 (light), 9.1:1 (dark) |
| Closing CTA over the beams, brightest of 12 frames | Ink 7.6:1 and 6.8:1; secondary 4.7:1 and 4.2:1 (display-size text, 3:1 needed) |
| Fact band over the wave, brightest of 12 frames | Labels 4.9:1 and 5.2:1; numerals 7.9:1 and 8.4:1 |
| Reduced motion | Reveal never arms, seams render joined, beams and wave paint a still frame, hero shows its settled state |
| Headings | One `h1`; every section keeps an `h2`. The safety `h2`'s accessible name is now its first sentence only. |

## Design critique against Stripe and Linear

- **What holds.** The first screen now has one clear subject: a strong two-line claim with a lit stage that carries real depth. The action blue arrives as light rather than as fills, and the tick is the payoff. Next to Stripe's first screen it holds the same level of finish without borrowing its look.
- **Changed after the critique.** The bill card bled exactly to the viewport edge at 1440, which read as a crop. It now runs clearly off the edge (`b4f99fe`).
- **Still weaker than the references.** Linear's intros sit on a firm left edge with short headings throughout. Features and verified are still three lines in a half column; see question 3.

## Rules held

- No prices, rates or market numbers. `₦25,000.00` stays on the receipt marked "Example".
- The form's behaviour is untouched. The create section only moved its intro and the panel's sticky range.
- The CoinGecko credit stays on the create form and footer. The GeckoTerminal credit stays under token safety and in the footer. The logo files are unchanged.
- Beams and canvases pause when off-screen or when the tab is hidden. Their text contrast is measured against their brightest frame. They are smooth at 4x CPU.

## Follow-ups (not done here)

1. **`/pay/<id>` with a non-sample id while the backend is down** shows 2 overlay issues.
   - A `fetch failed` 500 escapes the pay route's error boundary, so the root re-renders on the client.
   - That re-render then trips "Encountered a script tag" on the root layout's inline theme script.
   - Moving the script to `next/script` with `beforeInteractive` did not help, so I reverted it.
   - This needs the pay route to catch the fetch failure, which is owner code. It doesn't happen with the backend up or with the sample ids.
2. **Share illustration.** The "Solana Pay QR" label is clipped at the right edge of its stage. This predates 4c.
3. **Verified section.** The left column is vertically centred against a taller right column, so its eyebrow starts lower than the section padding suggests. It might want `items-start`.
4. **Very wide screens.** The hero stage is capped at 60 rem, so at 1920 the card no longer bleeds past the viewport (it ends at 1912). That's a choice; see question 2.

## Questions for review

1. **Fact tiles.** The 80% navy fill behind each fact cell is a visible change to the band: the wave now shows mainly around and between the tiles. The alternative is masking the wave away from the text rows, which leaves a plainer band. Keep the tiles?
2. **Bleed on wide screens.** Should the hero card bleed off the edge at every width (drop the 60 rem cap and let the stage grow), or is bleeding only up to about 1700 px right?
3. **Intro split.** Features and verified sit at exactly three lines. Apply the split to them too, for a calmer set of headings, or keep the rule at more than three lines?
