# Superteam Earn submission: draft answers

Draft for Emmanuel to edit and paste into the form. Track: Consumer Apps. Plain words, no claims beyond what the product does. Anything not built or not yet confirmed live is listed at the end under **Check before submitting**.

---

## 1. Project name + one-line pitch

Name: **AnyPay**

Pick one pitch (each ≤ 20 words):

1. Lagos vendors price in naira, buyers pay with any Solana token, vendors receive USDC, verified on-chain.
2. Send a naira price as a link. Your buyer pays with any token they hold; you get USDC, checked on-chain.
3. Price in naira. Get paid in USDC from any token in your buyer's wallet, with on-chain proof.

---

## 2. What role does CoinGecko API play?

CoinGecko is how AnyPay knows what a buyer's tokens are worth and whether they are safe to pay with. Every quote, safety badge and wallet preview runs on it.

- **Simple price** (`/simple/price`, USDC and SOL in NGN, USD, EUR, GBP): turns the vendor's ₦25,000 into the exact USDC the invoice is worth.
- **Wallet balances** (`/onchain/wallets/{address}/balances`): one call lists every token the buyer holds with its USD value, so checkout shows only the tokens that can cover the bill.
- **On-chain token price** (`/onchain/simple/networks/solana/token_price`): re-prices the chosen token when the 60-second quote is locked.
- **Token info** (`/onchain/networks/solana/tokens/{address}/info`): mint and freeze authority, honeypot flag, top-10 holder share and GeckoTerminal score drive a plain-English badge: "Safe to pay with", "Low liquidity, may cost more" or "Risky token".
- The read-only mainnet preview runs the same balance and token-info calls on any real address.

This is why the long tail matters. Buyers rarely hold just SOL or USDC; they hold BONK, JUP, memecoins and dust. CoinGecko prices hundreds of these tokens and flags the risky ones, so AnyPay can accept them without guessing.

---

## 3. How does your project use Solana?

The buyer connects Phantom or Solflare and pays in one signature.

- **Solana Pay reference:** every payment carries its own reference key, so the server finds the transaction on-chain without trusting the browser. The reference rides on a 0-lamport self-transfer, because the SPL Memo program rejects non-signer accounts (we confirmed this by simulation).
- **Jupiter Swap V2:** `/order` with exact output gives the token amount that buys the invoice in USDC; `/build` makes the swap into the vendor's USDC account. Before the buyer signs, a guard checks the swap's guaranteed minimum still covers the invoice. If it doesn't, we raise the input once, then refuse rather than underpay.
- **Server-side verification:** the server finds the transaction by its reference and compares the vendor's USDC balance after and before. Only then is the invoice marked paid and the receipt written.
- **Blinks:** each invoice is also a Solana Action, payable from a link in a post or chat; the checkout page shows the same Blink buttons.
- **Judge mode:** on devnet the payment is a real SOL or USDC transfer at live CoinGecko prices, so anyone can test it end to end at no cost.

---

## 4. Feedback on building with CoinGecko API (optional)

None of these were observed first-hand by the person drafting; each comes from the team's docs reading on 4 Dec. Keep a bullet only if someone on the team saw it happen, otherwise drop it or keep the "unverified" tag.

- *(unverified)* The wallet balances endpoint is Analyst-tier and mainnet-only. That one fact shaped our design: a judge's devnet wallet has nothing CoinGecko can price, so we added a read-only mainnet preview next to the devnet payment.
- *(unverified)* Rate-limited (429) responses still use up credits, so we cache prices for seconds and token info for minutes, and back off instead of retrying in a loop.
- *(unverified)* The batch on-chain price endpoint takes up to 100 addresses in one call, which keeps a full wallet re-price to a single request. Prices arrive as JSON numbers; we read them as strings so payment math stays in exact integers.

---

## Check before submitting

Each item below is described in the answers as what the product does. Confirm it works in the live app, or reword the answer.

| Item | Where it shows up | State (7 Dec) |
|---|---|---|
| CoinGecko market client (FX, token prices) | §2 all bullets | Live: `GET /api/fx` returns real rates on production |
| Wallet scan: only tokens that cover the bill | §2 wallet balances | Backend built (`POST /api/pay/{id}/scan`), using the same balance rules as the quote, including fees and rent; tokens that need SOL for fees are listed with that reason. Page not built |
| Safety badge from token info | §2 token info | Backend built (`GET /api/tokens/{mint}/safety`); page not built |
| Read-only mainnet preview | §2 last bullet, §4 first bullet | Backend built (`POST /api/preview/scan`); page not built |
| Wallet connect (Phantom / Solflare) | §3 opening line | Not built (cage4d) |
| Mainnet swap (Jupiter quote + build + minimum-output guard) | §3 Jupiter bullet | Built and wired into quotes; USDC pays by direct transfer. Mainnet is off on production (`LIVE_ENABLED=false`), so judges can't pay on mainnet |
| Mainnet verification by USDC balance change | §3 verification bullet | Built; runs only when mainnet is on |
| Blinks / Solana Actions | §3 Blinks bullet | Verified live on 7 Dec: a Blink payment broadcast by the wallet reached PAID in ~1.5 s. dial.to is paused by its owner, so the demo shows the Blink on our checkout page |
| Devnet judge mode end to end | §3 judge mode bullet | Backend built; live devnet test running on 7 Dec; needs the frontend |
| Receipt page | §3 verification bullet | Backend `GET /api/receipts/{id}` built; page not built |
| CoinGecko attribution next to every price | Required by the rules, not in the answers | Not built (frontend) |
| Word counts | §2 and §3 must stay ≤ 200 words after edits | Re-count after editing |
