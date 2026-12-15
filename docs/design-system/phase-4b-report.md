# Phase 4b report: the landing

Branch `cage4d/design-system`, eight commits, not pushed. `origin/hckerson/development` was still `a4e443e` before the last commit. The viewer is `docs/design-system/viewer/phase-4b.html` (not committed).

| Commit | What |
|---|---|
| `4719060` | Illustration system: ledger-light iso style, stage tokens, 11 illustrations plus primitives, gallery on `/design`, `ILLUSTRATION.md`, Q12 recorded, DIRECTION lines marked superseded. |
| `5528e7d` | Multi-section landing on a navy stage: sticky header, hero, how it works, token safety, feature cards, verified receipt, fact band. |
| `014975b` | Create section (form unchanged, share side panel), preview band, closing CTA. |
| `fe7f725` | Page-long seam, first version: one segment per section, joined by a CSS view timeline. |
| `f672fed` | Diagonal light beams behind the closing CTA (owner request, replaces the converging streaks). |
| `2bf321f` | Footer: placeholder links, X and LinkedIn, and the newsletter form removed. |
| `6d65bdd` | Scroll-progress conduit on desktop (owner request, replaces `fe7f725`'s per-section segments above 768 px). |
| `450b2c9` | Conduit fades behind the navy stage sections (owner request); the progress head stays at full strength. |

## Anatomy

| Stripe / Linear section | AnyPay equivalent |
|---|---|
| Stripe sticky nav that gains a surface on scroll | Header over the navy hero, gains a hairline and blur after 8 px |
| Stripe hero: claim, two CTAs, product art on the right | Navy hero: "Ask for an exact amount. Get paid in USDC.", Create an invoice / See it on a real wallet, iso hero stage where many tokens settle into one USDC disc |
| Linear "how it works" three columns | Three hairline columns with a seam that joins on scroll |
| Stripe product deep-dive with a real UI fragment | Token safety: the README rules beside an example token list |
| Linear feature cards with illustration headers | Dust pays / No SOL needed |
| Stripe proof section (a real object, not a claim) | Verified, then receipted: example naira receipt beside the chain illustration |
| Stripe stats band over the wave canvas | Fact band over a Canvas 2D dot wave |
| Stripe "start now" block | Create section: the real form plus "Then share it as a link, QR or Blink" |
| Linear secondary product teaser | Preview band leading to `/preview` |
| Stripe closing CTA on a dark stage | "Many tokens in. One USDC payment out." over diagonal light beams; the conduit closes here |
| Linear scroll progress / section rail | Left conduit: lit length tracks page progress, nodes light per section |

## Illustrations

All in `components/illustration/`, one ledger-light iso language: hairline ink, one accent, `ill-grid` dot stage only behind the art.

| Key | Where | Says |
|---|---|---|
| hero | Landing hero | Many tokens stream into one USDC disc, tick lands (first-impression moment, plays once, done by 4 s) |
| spot-bill / spot-tokens / spot-settle | How it works | Bill in a currency, tokens in a wallet, one settled payment |
| share | Create side panel | Link, Solana Pay QR and Blink fanned from one invoice |
| dust | Dust pays card | Up to three holdings join into one bill |
| nosol | No SOL needed card | The fee is paid by the relayer and repaid in USDC in one transaction |
| verified | Receipts band | Paid receipt beside on-chain blocks |
| preview | Preview band | A wallet seen through a read-only lens |
| broken | Pay and receipt not-found / error notices | The seam that didn't close |
| scan | `/design` only | Removed from the safety section at the owner's request; the real token list carries it |
| dust-stage | `/design` only | Dust pays on its stage |

## Sections, claims and their source

| Section | Claim | README line |
|---|---|---|
| Hero | Bill in NGN/USD/EUR/GBP, paid in USDC | 5 |
| How it works | Link, QR or Blink; Phantom or Solflare; one signature; verified on-chain | 5, 28, 34 |
| Token safety | Risky / May cost more / Good rules, wording from the README; list labelled "Example", no amounts | 22 |
| Dust pays | Up to three tokens, fewest and safest, one approval | 33 |
| No SOL needed | Relayer pays the fee, repaid in USDC in the same transaction | 32 |
| Verified | Found by reference, USDC balance change checked, never trusts the browser; receipt links Solscan | 34, `lib/receipt/constants` |
| Facts | 60 s quote, 0 SOL needed, 1 signature, 3 tokens per bill | 19, 32, 33 |
| Footer | Live API health, rates and Blink rules links | 44 |

No price, rate or balance on the landing is invented. The receipt and token list are labelled "Example" and show the bill amount only.

## Owner changes during the phase (relaxations of the brief)

- **Canvas behind text.** The brief said canvas only in the hero and nothing looping behind text. At the owner's request ("some fun animated stuff on a canvas like in that stripe") two Canvas 2D fields loop: the dot wave behind the fact band and diagonal light beams behind the closing CTA. Both: DPR capped at 2, paused offscreen and when the tab is hidden, one still frame under reduced motion, text contrast checked over the brightest frame. Not every section has an illustration; the safety section is text and the real list.
- **Beams** adapted from a beams-background pattern, but drawn in stage tokens (glow, action, line) with one blur pass, sized to the section, no motion library, no full-viewport canvas.
- **Conduit.** The owner asked that the left line show progress to the end of the page and look like a sci-fi conduit. Desktop now has one SVG path: rounded diagonal jogs at each section boundary, dotted track ahead, solid glowing line and head behind. The head sits at `scrollY + viewport × progress`, so it reaches the bottom exactly at the end of the page. A feathered SVG mask dims the line where it passes behind the hero, the fact band and the closing CTA, so it reads as running behind the navy stages and over the plain sections. It is a scroll indicator, so it keeps working under reduced motion (it only follows the user's own scroll). Phones keep a short per-section seam.

## Checks

- `npm run type-check`, `npm run lint`, `npm test` (359 passed) at every commit.
- CLS (Slow 4G, 4× CPU, cold cache): 0.0000 at 390 and at 1440, no shifts recorded.
- Contrast on navy: stage ink 16.4 (light) / 17.4 (dark), secondary 10.1 / 10.7, stage action button ink 4.73, action against stage 3.46 / 3.68 (non-text 3:1).
- Reduced motion: hero shows the settled state, reveals and seams show final states, canvases draw one frame.
- 390 px: hero stacks, no horizontal overflow, the conduit is hidden and per-section seams show.
- Footer: no `href="#"` left in `app`, `components` or `lib`; external links open in a new tab and announce it.
- LCP is the hero heading (text); no WebGL.

## Open questions

1. **Conduit on phones.** Recommendation: keep the short seams; a page-long line at 390 px competes with the content gutter.
2. **Fact band "3 tokens".** True per README line 33 ("up to three"); the label reads "tokens at most per bill". Recommendation: keep.
3. **Unused `INVOICE_COPY` keys** left by the removed hero sections. Recommendation: remove in a cleanup commit after review.
4. **Footer social row** now holds only GitHub. Recommendation: keep the icon; drop the row if X or LinkedIn never appear.
