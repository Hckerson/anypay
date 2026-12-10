# AnyPay: Long Tail Hackathon To-Do

*Updated 7 Dec 2026. Team of two from today: **Emmanuel = backend, cage4d = frontend** (praiz has left). Full spec and rules: [`TEAM_BRIEFING.md`](TEAM_BRIEFING.md).*

- **Internal submit:** Fri 11 Dec
- **Hard deadline:** 15 Dec 23:59 UTC (16 Dec 00:59 Lagos)
- **Winners announced:** 22 Dec

---

## Deadlines for claims and forms

These dates are set by CoinGecko and Superteam, and missing them costs us something.

| What | Who | Deadline | What happens if we miss it |
|---|---|---|---|
| Claim your own CoinGecko Analyst API key at [tally.so/r/4arjxO](https://tally.so/r/4arjxO) | cage4d (Emmanuel already has his) | **12 Dec, 23:59 UTC** | No key of your own for local development. The hackathon key can't be shared |
| Submit on Superteam Earn (once, by the team lead) | Emmanuel | **15 Dec, 23:59 UTC** (16 Dec 00:59 Lagos) | No entry |
| Free Analyst access ends, for every hackathon key, including the one the live app uses | — | **31 Dec** | The live app stops getting CoinGecko data after this. Judging finishes on 22 Dec, so it's covered |
| If we place 1st–5th: send the email of the CoinGecko account that should get the prize plan, through CoinGecko's private form | Whoever holds the plan (agree by 8 Dec) | **Within 14 days of 22 Dec (by 5 Jan 2027)** | We lose the API-plan prize (Lite plan worth $5,988, or Analyst worth $1,548) |
| Prize plan goes live | CoinGecko | Applied by **15 Jan 2027**, then runs 12 months | Plans can't be paused, transferred or cashed out. If you already pay for CoinGecko, make a new account for the prize |
| USDC prize (1st–3rd only) | Superteam pays the team lead's wallet | After 22 Dec | Paid as one lump sum to Emmanuel's connected Solana wallet; we split it as agreed |

---

## cage4d: frontend + proof

- **Mon 7:** read the Builder Kit "Wallet interface" recipe so we don't copy it. Sync the API contract (`pnpm contract`), set up the wallet provider and build the invoice page `/`.
- **Tue 8:** checkout `/pay/[id]`: bill, wallet connect, token picker with safety badges, and the "Preview with a real wallet" panel (mainnet).
- **Wed 9:** 60-second quote countdown, sign and pay, payment status, devnet faucet link, QR, and the receipt page `/receipt/[id]` with the Solscan link.
- **Thu 10:** error and outage states, 404/500, a full fresh-browser test on the live URLs, the Blink panel test (dial.to is paused; render the Blink from `GET /api/actions/pay/{id}` on our checkout page), 2–4 README screenshots, and **recording the demo (3 min max)**.
- **Fri 11:** final video (public YouTube, Loom or X link) and team credits.
- **Show "Powered by CoinGecko API" / "On-chain data provided by GeckoTerminal"** with the Brand Kit logo, linked to coingecko.com/en/api, everywhere CoinGecko data appears: wallet preview, token picker, quote, receipt.
- Send Emmanuel **your X handle by Tue 8** for the submission form.

## Emmanuel: backend + submission

- **Mon 7:** CoinGecko `market/` client, cache, `GET /fx`, plus the error-code list for the frontend.
- **Tue 8:** wallet balances, token safety info, safety + ranking rules, and the scan + mainnet preview endpoints.
- **Wed 9:** Blink action + `actions.json`, and the Solana Pay transaction request.
- **Thu 10:** fix whatever QA finds, and draft the form answers (pitch, CoinGecko's role, how we use Solana).
- **Fri 11:** connect the payout wallet on Superteam, make the repo public after a key scan, and **submit once**.

## Both of us

- **Agree the USDC split and who holds the CoinGecko API plan, in writing, by Tue 8.**
- Rules that get us disqualified: **no API keys in git, no mocked or fake prices anywhere** (demo included), and **don't let it look like the Builder Kit recipe with a new skin.**
- The frontend never calculates prices or decides "paid". It only shows what the backend returns.
- Every push to `staging` deploys to the live URLs: [anypay-frontend.vercel.app](https://anypay-frontend.vercel.app) and [anypay-backend.vercel.app](https://anypay-backend.vercel.app/api/health).
