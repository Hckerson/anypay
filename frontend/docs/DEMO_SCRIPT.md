# Demo video: shot list

For cage4d (records) and Emmanuel. Target: **≤ 3 min** (shots below total 2:55). One line of voice-over (VO) per shot; read it plainly.

**Status key:** **needs cage4d panel** = the screen isn't built yet (the backend behind it is). **TBD (Emmanuel deciding)** = waiting on a decision. Everything else can be filmed today.

## Before filming

- [ ] The zero-SOL proof passes: `~/.anypay-e2e/zero-sol-e2e.cjs` reaches PAID with the buyer's SOL 0 → 0. The relayer is funded on devnet.
- [ ] Buyer wallet (devnet): 0 SOL, some devnet USDC from Circle's faucet.
- [ ] Dust film wallet (mainnet, read-only): **TBD (Emmanuel deciding)**. It needs 2–3 tokens of ≈ $8–12 each that together cover a small bill.
- [ ] Every price on screen shows the CoinGecko attribution (needs cage4d panel).

## Shots

| # | On screen | VO | Length |
|---|---|---|---|
| **1. The problem** | | | |
| 1 | A wallet holding a few small tokens (e.g. $8 BONK, $9 JUP, $7 WIF) and **0 SOL**, next to a ₦15,000 bill. **TBD (Emmanuel deciding)** | "Your buyer has tokens, but no SOL for fees, and no single token covers the bill." | 0:12 |
| **2. The vendor** | | | |
| 2 | The vendor types ₦15,000 and a note and taps Create; the USDC amount appears, converted live. **needs cage4d panel** | "A Lagos vendor prices in naira. AnyPay converts it to USDC at CoinGecko's live rate." | 0:15 |
| 3 | The share sheet: payment link, Solana Pay QR and Blink. **needs cage4d panel** | "They share one link: as a page, a QR code or a Blink." | 0:10 |
| **3. Zero SOL (devnet)** | | | |
| 4 | Checkout on the 0-SOL devnet wallet: USDC selected, the **"Network fee covered by AnyPay"** badge and the reimbursement line. **needs cage4d panel** | "No SOL? No problem. AnyPay pays the network fee, and the buyer repays it in USDC in the same transaction." | 0:18 |
| 5 | The wallet's approval pop-up: one signature and no SOL fee shown. | "One signature. The wallet asks for nothing else." | 0:08 |
| 6 | Solana Explorer (devnet) for that transaction: the fee payer is AnyPay's relayer, and the buyer's SOL balance is **0 → 0**. | "On-chain: AnyPay paid the fee, and the buyer's SOL is still zero." | 0:15 |
| 7 | Status turns PAID, then the receipt. **needs cage4d panel** | "Paid, and the vendor got USDC." | 0:10 |
| **4. Dust pays (mainnet, read-only)** | | | |
| 8 | "Preview with a real wallet": paste the film wallet's address and a ₦ bill. **needs cage4d panel**; wallet **TBD (Emmanuel deciding)** | "Now a real mainnet wallet, read-only: nothing is signed." | 0:12 |
| 9 | The dust plan: 2–3 tokens, each with its share and ✅, then "Covered". **needs cage4d panel** | "No single token covers the bill, so AnyPay picks up to three that do together, and checks each one can really be swapped." | 0:20 |
| **5. CoinGecko** | | | |
| 10 | The wallet scan: tokens with prices, 24h change and safety badges ("Safe to pay with", "May cost more", "Risky token") with their reasons, plus "Powered by CoinGecko API" / "On-chain data provided by GeckoTerminal". **needs cage4d panel** | "CoinGecko prices every token, even long-tail ones, and flags the risky ones before anyone pays with them." | 0:20 |
| **6. Verification and receipt** | | | |
| 11 | Explorer: the payment's reference key, and the vendor's USDC balance before and after. | "AnyPay finds the payment on-chain by its own reference and checks the vendor's USDC really arrived." | 0:13 |
| 12 | The receipt page marked verified on-chain, with a link to the transaction. **needs cage4d panel** | "Only then does it issue the receipt." | 0:07 |
| **Close** | | | |
| 13 | Logo, app URL, "Built on Solana · Powered by CoinGecko API". | "Price in naira. Get paid in USDC from any token: even dust, even with no SOL." | 0:15 |

## Notes

- **Shots 5, 6 and 11** can be filmed now: the wallet pop-up and Solana Explorer. Film 5 and 6 on the same transaction as shot 4.
- **Mainnet payments are off on production**, so dust is shown read-only (shots 8–9). Don't show a mainnet payment or say one happened.
- **dial.to is paused by its owner.** Shot 3 shows the Blink on our own share sheet or checkout, not dial.to.
- Shot 9's wording ("checks each one can really be swapped") holds because every leg is built and simulated before it gets ✅.
- Keep the ₦ amount the same in shots 1, 2 and 8.
