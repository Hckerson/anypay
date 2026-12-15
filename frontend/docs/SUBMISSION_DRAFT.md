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
- **Wallet balances** (`/onchain/wallets/{address}/balances`): one call lists every token the buyer holds with its USD value, so checkout shows only the tokens that can cover the bill, or up to three small ones that cover it together.
- **On-chain token price** (`/onchain/simple/networks/solana/token_price`): re-prices the chosen token when the 60-second quote is locked, and SOL when AnyPay covers the fee.
- **Token info** (`/onchain/networks/solana/tokens/{address}/info`): mint and freeze authority, honeypot flag, top-10 holder share and GeckoTerminal score drive a plain-English badge: "Safe to pay with", "Low liquidity, may cost more" or "Risky token".
- The read-only mainnet preview runs the same balance and token-info calls on any real address.

This is why the long tail matters. Buyers rarely hold just SOL or USDC; they hold BONK, JUP, memecoins and dust. CoinGecko prices hundreds of these tokens and flags the risky ones, so AnyPay can accept them without guessing.

---

## 3. How does your project use Solana?

The buyer connects Phantom or Solflare to pay.

- **Solana Pay reference:** every payment carries its own reference key, so the server finds the transaction on-chain without trusting the browser. It rides on a 0-lamport self-transfer, because the SPL Memo program rejects non-signer accounts.
- **Jupiter Swap V2:** `/order` (exact output) gives the token amount the invoice needs; `/build` makes the swap into the vendor's USDC account. A guard checks the swap's guaranteed minimum still covers the invoice, or we refuse rather than underpay.
- **No SOL needed:** AnyPay's relayer can pay the network fee; the buyer repays it in USDC inside the same transaction.
- **Dust pays:** up to three small holdings pay one bill, one transaction each, built for one wallet approval.
- **Server-side verification:** the server finds the transaction by its reference and compares the vendor's USDC balance after and before. Only then is the invoice paid and a receipt written.
- **Blinks:** each invoice is also a Solana Action, payable from a link; the checkout shows the same Blink buttons.
- **Judge mode:** on devnet the payment is a real SOL or USDC transfer at live CoinGecko prices, free to test end to end.

---

## 4. Feedback on building with CoinGecko API (optional)

None of these were observed first-hand by the person drafting; each comes from the team's docs reading on 4 Dec. Keep a bullet only if someone on the team saw it happen, otherwise drop it or keep the "unverified" tag.

- *(unverified)* The wallet balances endpoint is Analyst-tier and mainnet-only. That one fact shaped our design: a judge's devnet wallet has nothing CoinGecko can price, so we added a read-only mainnet preview next to the devnet payment.
- *(unverified)* Rate-limited (429) responses still use up credits, so we cache prices for seconds and token info for minutes, and back off instead of retrying in a loop.
- *(unverified)* The batch on-chain price endpoint takes up to 100 addresses in one call, which keeps a full wallet re-price to a single request. Prices arrive as JSON numbers; we read them as strings so payment math stays in exact integers.

---

## Check before submitting

Each item below is described in the answers as what the product does. Confirm it works in the live app, or reword the answer.

| Item | Where it shows up | State (backend 7 Dec; frontend 15 Dec) |
|---|---|---|
| CoinGecko market client (FX, token prices) | §2 all bullets | Live: `GET /api/fx` returns real rates on production |
| Wallet scan: only tokens that cover the bill | §2 wallet balances | Backend built (`POST /api/pay/{id}/scan`), using the same balance rules as the quote, including fees and rent; tokens that need SOL for fees are listed with that reason. Checkout page built (`/pay/[id]`) |
| Safety badge from token info | §2 token info | Backend built (`GET /api/tokens/{mint}/safety`); shown on checkout and on the preview page |
| Read-only mainnet preview | §2 last bullet, §4 first bullet | Backend built (`POST /api/preview/scan`); page built (`/preview`) |
| Wallet connect (Phantom / Solflare) | §3 opening line | Built: wallet dialog on checkout. Wallet sign-in for the dashboard added 15 Dec; not yet tried against the live backend |
| Mainnet swap (Jupiter quote + build + minimum-output guard) | §3 Jupiter bullet | Built and wired into quotes; USDC pays by direct transfer. Mainnet is off on production (`LIVE_ENABLED=false`), so judges can't pay on mainnet |
| Mainnet verification by USDC balance change | §3 verification bullet | Built; runs only when mainnet is on |
| Blinks / Solana Actions | §3 Blinks bullet | Verified live on 7 Dec: a Blink payment broadcast by the wallet reached PAID in ~1.5 s. dial.to is paused by its owner, so the demo shows the Blink on our checkout page |
| Devnet judge mode end to end | §3 judge mode bullet | Checked on the live URLs 15 Dec, up to signing: a devnet invoice created on production opens its checkout, Blink (`/api/actions/pay/{id}`), Solana Pay request and receipt ("Not paid yet") with 0 console errors, and the preview scans a real mainnet wallet ("source": "CoinGecko API"). A signed devnet SOL payment on production reached PAID 3 s after submit (bill `d586484f…`, tx `2y8zgr7o…`, receipt "Bill paid", settled as 1.0943 USDC, 15 Dec 17:08 UTC); signed by the team test wallet through the same quote → sign → submit calls the checkout makes. Then paid by hand in Chrome with Phantom on the live checkout: bill `7fca26bb…` (₦1,500) PAID, 1.0945 USDC, tx `ZnPzAyFx…`. MetaMask cannot sign devnet bills (it simulates on mainnet whatever chain is passed); use Phantom or Solflare |
| Receipt page | §3 verification bullet | Backend `GET /api/receipts/{id}` built; page built (`/receipt/[id]`) |
| CoinGecko attribution next to every price | Required by the rules, not in the answers | Confirmed on the live URLs 15 Dec: "Powered by CoinGecko API", linked to coingecko.com, on the create page, checkout, receipt and preview |
| Zero SOL: AnyPay's relayer pays the fee, buyer repays in USDC | §3 No SOL bullet; §2 token price bullet | Proven on production 15 Dec 17:31 UTC: a buyer holding 0 SOL paid a $1 devnet bill in USDC, PAID in 7.8 s, buyer SOL 0 → 0, relayer paid 0.00076 SOL and was repaid 0.0466 USDC in the same transaction (bill `b51119f3…`, tx `3GS3X71a…`). Checkout uses the sponsored fee and falls back to "pay your own fee" when the sponsor is unavailable |
| Dust pays: up to 3 tokens pay one bill | §3 Dust bullet; §2 wallet balances bullet | Built and gate-tested; live proof pending: a dust plan on a real mainnet wallet with every leg ✅ (`~/.anypay-e2e/dust-proof.cjs`). Dust plan built in checkout and in the preview page's plan trial |
| Word counts | §2 and §3 must stay ≤ 200 words after edits | Re-count after editing |
