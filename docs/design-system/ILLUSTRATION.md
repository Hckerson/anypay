# Illustration: ledger light

AnyPay's illustrations draw one idea: **many pieces become one**. Token pieces travel along the settle seam and close into a single bill, paid in USDC and checked on-chain. Owner approval for illustrations is DECISIONS Q12, which supersedes the "no illustrations" lines in `DIRECTION.md` §1 and §6.

## Style

| Rule | Value |
| --- | --- |
| Projection | Isometric, 30° (`lib/illustration/iso.ts`: `iso(x, y, z)`). Floor circles draw as ellipses (rx × 1.2247, ry × 0.7071) and floor text uses the `FLOOR` matrix |
| Line | One weight, 1.25 px, round caps and joins, `vector-effect: non-scaling-stroke` so the weight holds at every size |
| Ink | Navy ink (`--colors-text`) on paper surfaces. Luminous line (`--colors-stage-line`) on the navy stage |
| Accent | One family only: action blue (`--colors-primary`, `--colors-stage-glow` on navy) with a soft glow halo. The accent marks the USDC settlement, the seam, the share target and the relay |
| Status | Success, warning and destructive tokens appear only where they mean that status: safety shields, the verified tick, the PAID stamp. Never as decoration |
| Pieces | Abstract token discs with one letter glyph. Disc colour comes from the hashed identity tiles (`identityIndex(glyph)`), the same hash the product uses for tokens without a logo. No real token logos, no brand marks, no numbers that could read as a price |
| Shapes | Built from the product's own parts: token discs, the seam, ledger rules, the bill sheet, the QR tile, the stamp, chain blocks |
| Texture | The dot grid (`ill-grid`) appears only inside an illustration stage, never behind text, forms or data |
| Colour source | Theme tokens only, no hex. Every colour is a CSS variable set by the `ill` utility (`--ill-*`), switched to stage values by `ill-stage` |
| Size | Each illustration is inline SVG, under 25 KB, no raster |

## Accessibility

`IllFrame` renders a `<title>`. Illustrations are decorative by default (`aria-hidden`), because every place that uses one also says the same thing in text. Pass `decorative={false}` to expose the title as `role="img"` with an `aria-label`. Titles live in `lib/illustration/copy.ts`.

## Motion

Only `transform`, `opacity` and `stroke-dashoffset` animate. Parts opt in with `data-part` inside a parent that carries the choreography utility:

| Part | What it does | Timing |
| --- | --- | --- |
| `piece` | Rises 8 px and fades in | `--durations-slower`, stagger 0–200 ms |
| `stream` | Seam line draws in (`pathLength=1`, dashoffset 1 → 0) | 600 ms smooth |
| `traveller` | A small disc runs the stream's two iso legs into the bill and fades | 900 ms smooth, 120 ms apart |
| `close` | The bill's seam closes | 420 ms |
| `settled` | The USDC disc and glow pop in with overshoot | 520 ms overshoot |
| `tick` | The verified tick draws | 300 ms |

The hero plays once per load and is done by about 1.6 s (budget: settled by ~1.5 s, finished within 4 s). There is no loop. Under `prefers-reduced-motion: reduce` every part fades to its final state at `--durations-normal`, with no delay and no travel. `MomentSignal` dispatches `wow:moment` when the part marked `data-moment-end` finishes.

## Inventory

| Component | Where it's used | What it shows |
| --- | --- | --- |
| `HeroStage` | Landing hero (navy stage) | Eleven pieces; three travel along seams into the bill; the seam closes, USDC settles, the tick draws |
| `ShareFan` | Create section side panel | One bill fanning out into a link, a Solana Pay QR and a Blink card |
| `WalletScan` | "Know what's safe" section | A wallet's discs on a tray, each with a Safe, May cost more or Risky shield |
| `DustPays` | Feature card | Up to three small discs joining along a seam into one payment |
| `NoSol` | Feature card | Inside one transaction frame: the relay pays the network fee; the buyer repays it in USDC |
| `VerifiedSeal` | "Verified, then receipted" section | A receipt with a closed seam and PAID stamp, linked to a chain of blocks with a tick |
| `PreviewLens` | Preview band | A magnifier over a wallet's holdings, one safety shield in view |
| `BrokenSeam` | `BillNotice` (pay and receipt not-found and error) | Two bill halves pulled apart, the seam in pieces, stray discs |
| `SpotBill` / `SpotTokens` / `SpotSettle` | "How it works" columns | Bill in ₦ $ € £, token pieces, USDC settled and checked |

Primitives: `IsoDisc`, `IsoSheet`, `IsoSeam`, `IllShield`, `IllTick`, `IllStamp`, `IllQr`, `IllFrame`. The QR tile is an abstract pattern, not a scannable code.

## Adding one

1. Compose primitives inside `IllFrame`. Pass `stage` when it sits on navy.
2. Put the title in `lib/illustration/copy.ts`.
3. Keep layout numbers in the component or, if they're shared or long, in `lib/illustration/`.
4. Add it to the `/design` Illustrations section and check it in both themes.
