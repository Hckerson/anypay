# Design brief

The decisions every layer reads (pagecraft, Setup before the first component). Look values marked **pending** are filled from the approved token dossier; nothing here is a default.

## Product and audience

- **What:** a Solana payments app. A vendor prices a bill in naira (or USD, EUR, GBP); a buyer pays from any token in their wallet, even dust, even with no SOL; the vendor receives USDC.
- **Who:** vendors in Lagos and their buyers, many new to crypto, on phones first. Judges test it on desktop.
- **Pages:** checkout `/pay/[id]` (built first), receipt `/receipt/[id]`, home `/` (invoice creator and a read-only wallet preview).
- **Kind:** an app, not a marketing site. Every page is a task page (PAG-B1).

## Look

- **Character: web3-native, chosen by the owner (2026-12-10).** It reads as a Solana product, done with craft. Template tells stay out: copied purple-on-black gradients, glow on everything, low-contrast greys.
- **Themes:** light and dark are both designed (TOK-B16). Primary theme: **pending**.
- **Proof is shown, not hidden:** wallet, fee cover, explorer links and "verified on-chain" are first-class marks, never footnotes.

## Colour jobs (TOK-B4)

Each hue has one job. Values are **pending**.

| Job | Used for |
| --- | --- |
| Action | Primary buttons, links, focus ring, selected row (one family) |
| Test money | The devnet marker, only |
| Success | Paid, confirmed, a leg that landed |
| Warning | Caution tokens, quote about to expire, partial payment |
| Danger | Risky tokens, failed legs, errors |
| Info | Fee covered, neutral notices |
| Neutral | Every grey, wash, hairline, shadow and scrim, one temperature (TOK-B6) |

## Type roles (TOK-B12)

- **Display or title, body, mono.** Mono carries addresses, signatures and token amounts.
- **Figures:** tabular everywhere an amount sits in a column or counts down.
- **Faces:** **pending**. Every face must have the naira sign (₦, U+20A6).

## Density and shape

- **Density:** compact by default. Touch targets are at least 44px (PRI-B11).
- **Shape family** (controls, cards and overlays, chips): **pending**, one family applied by meaning (TOK-B11).
- **Depth recipe and border treatment:** **pending** (TOK-B9, TOK-B10).

## Amounts and identifiers

- **Lead figure:** the bill in the vendor's currency, with USDC beneath it.
- **Fiat precision:** fiat shows 2 decimals; token amounts keep their own precision and are never rounded down.
- **Addresses:** shortened as `4…4` with the full value on hover, focus and in print, plus copy and an explorer link.

## Behaviour (feel.md)

- **Payments wait for the server and say so** (FEEL-B2). No optimistic paid state.
- **Each section loads and fails on its own** (FEEL-B6, FEEL-B14). Skeletons mirror the final geometry (FEEL-B7).
- **The selected token lives in the URL** (FEEL-B13).
- **Root layout:** one polite and one assertive live region, and one offline notice (FEEL-B15, FEEL-B16).
- **Command palette:** absent. Three task pages and no records to reach (CHR-B7).

## Icons

**Tabler Icons is banned** (owner, 2026-12-04). The replacement set is **pending** its stackcraft ranking. Until then, marks are a word plus a shape or fill.
