# AnyPay — Team Brief & Technical Spec (Long Tail Hackathon, Consumer Apps)

*Single source of truth for the `Hckerson/anypay` monorepo. Verified against the official listing, hackathon FAQ, Builder Kit, CoinGecko and Jupiter docs on **4 Dec 2026** (sources at the end). If something here disagrees with the listing, the listing wins. Tell the team lead.*

**Day-to-day to-do list and claim deadlines:** [`TEAM_TODO.md`](TEAM_TODO.md)

---

## 0. The One-Paragraph Version

A merchant in Lagos types **₦25,000**, gets a link, QR and Blink. The buyer opens it, sees **which tokens in their wallet can pay that bill and whether each one is safe to sell**, picks one, and pays in a single signature. The merchant gets USDC, and the receipt is verified on-chain, never trusted from the browser.

**Our edge over the official reference build:** the Builder Kit's *Wallet interface* recipe already prices a wallet and shows safety badges. **We must not be that recipe with a new skin** (explicitly not considered for prizes). What the recipe does not do, and what we lead with in the README, video and submission:

1. Fiat-priced invoices (NGN/USD/EUR/GBP) with a **locked quote**.
2. **Pay with any token, settle in USDC** in one signature (Jupiter swap + Solana Pay `reference`).
3. **Server-side on-chain verification** and a permanent receipt.
4. A **Blink** so the invoice can be paid from a post or a chat.

The wallet scan and safety badge are supporting steps, not the headline.

---

## 1. Competition Snapshot

| Item | Detail |
|---|---|
| Event | Long Tail: A CoinGecko API Hackathon on Solana (Superteam Earn) |
| Hub | https://superteam.fun/earn/hackathon/long-tail |
| Our track | Consumer Apps: https://superteam.fun/earn/listing/long-tail-consumer-apps-with-coingecko-data |
| Hard deadline | **15 Dec 2026, 23:59:59 UTC = 16 Dec, 00:59 Lagos (WAT)** |
| Internal ship target | **11 Dec** (leaves 4 days of buffer) |
| Winners announced | 22 Dec 2026 |
| Prizes | 1st **$3,000 USDC** · 2nd **$2,000** · 3rd **$1,250**, each + 1-yr CoinGecko Lite plan ($5,988). 4th–5th: 1-yr Analyst plan only (**no cash**) |
| Plan prizes | Applied to a CoinGecko account we name via a private form **within 14 days of 22 Dec**. They start 15 Jan 2027 and are not transferable or cashable |
| Builder Kit | https://faint-thicket-5vqq.here.now/index.html (study the Wallet interface recipe so we don't copy it) |
| Help | Builders Telegram: https://t.me/+uEoXo_kXpe84NjM9 · support@coingecko.com |

### How judges score
1. **Usefulness:** a real problem for a specific user. Would someone use it next week?
2. **CoinGecko data at work:** the data drives the product and is used well.
3. **Execution:** works end to end, and a judge can run it from the README.
4. **Solana integration:** wallets, payments, programs, Actions/Blinks.
5. **Design & demo:** clear UX and a clear 3-minute story.

**Track lens:** *"Could someone new to crypto use it without help?"* No jargon in the UI: say "Pay ₦25,000 with your BONK", not "swap ExactIn via Metis route".

---

## 2. Rules That Can Knock Us Out

| Rule | What we do |
|---|---|
| A template / starter / **Builder Kit recipe with a new skin** is not considered | Lead with invoice → quote → settle → verify → receipt (§0). Never copy recipe code or layout |
| **Leaked API keys or fabricated results** remove the entry | Keys only in `backend/.env`. No mocked prices anywhere, including the demo |
| CoinGecko must be **core**, not a mention | Every quote, safety badge and wallet preview comes from CoinGecko (§5) |
| Must use Solana | Wallet connect + signed payment + on-chain verification + Blink |
| **One project, one track** | Consumer Apps only |
| Built from **1 Dec** onward | Repo starts 4 Dec. The README says so, and states the Nest/Next scaffold is generic boilerplate |
| **Hackathon API key is personal**: don't share, sell or publish it | Each teammate claims their own key (form closes **12 Dec 23:59 UTC**: https://tally.so/r/4arjxO). Only the deployed backend holds the team lead's key |
| A real person owns the entry and receives the prize | Team lead `@Hckerson` |
| Regional eligibility | Nigeria is **not** on CoinGecko's excluded list. Every teammate checks their own country: https://support.coingecko.com/hc/en-us/articles/51759637961881-Excluded-Countries-List |

---

## 3. What We Must Submit

### Superteam Earn form (team lead submits once)
| Field | Owner | Draft by |
|---|---|---|
| Public GitHub repo link | Emmanuel | 11 Dec |
| Demo video ≤ 3 min (YouTube / Loom / X, public link) | cage4d | 11 Dec |
| Project name + one-line pitch | Emmanuel | 8 Dec |
| What role does CoinGecko API play? | Emmanuel | 10 Dec |
| How does your project use Solana? | Emmanuel | 10 Dec |
| **Team members' X handles** | Everyone sends theirs | **5 Dec** |
| Feedback on building with CoinGecko API (optional) | Anyone | 11 Dec |

Plus: a link to the **live app**.

### README (root) must contain
- Setup steps a judge can follow + **`backend/.env.example`** (no real keys). The two frontend keys are listed in the README itself; there is no `frontend/.env.example`.
- **"How CoinGecko API is used"**: each endpoint, what it powers, and where on screen.
- **"How Solana is used"**: wallet, Solana Pay `reference`, Jupiter swap, on-chain verification, Blink.
- **2–4 screenshots or GIFs.**
- **"Built during the hackathon"**: start date and what the scaffold is.
- Team credits.

### Attribution (required wherever the data appears)
Per the CoinGecko attribution guide (https://brand.coingecko.com/resources/attribution-guide):
- Prices, FX, wallet values and safety data are **on-chain data**, so show **"On-chain data provided by GeckoTerminal"** or **"Powered by CoinGecko API"** next to them.
- Use the real logo from the **Brand Kit** (not a screenshot), linked to `https://www.coingecko.com/en/api`.
- Place it on: wallet preview, token picker, quote panel and receipt.

---

## 4. Team & Payout

- **One submission only:** the team lead (`@Hckerson`) submits. Everyone is credited in the README, commits, submission and video.
- **Single-wallet payout:** Superteam pays the full USDC to the team lead's wallet. **Agree the USDC split and who holds the API plan in writing before 8 Dec.**
- Team lead's Solana wallet connected at `superteam.fun/earn/t/Hckerson/edit`.
- 100% TypeScript. No Rust/Anchor.

### Who owns what (two of us from 7 Dec)

*praiz left the team on 7 Dec. Their part, the whole frontend, moved to cage4d, and cage4d's backend part moved to Emmanuel, so the split is now backend / frontend with one seam.*

Each person owns the judging questions on their side:
- **Emmanuel:** did the money move correctly, and is the CoinGecko data real and well used?
- **cage4d:** can someone new to crypto pay without help, and can judges see the data and the proof?

| | **Emmanuel (`@Hckerson`)**: backend + lead | **cage4d**: frontend + proof |
|---|---|---|
| **Owns** | All of `backend/`: `invoices/`, `checkout/` (quotes, payments, status), `settlement/`, `routing/` (Jupiter), `verification/`, `receipts/`, RPC proxy, `lib/money.ts`, `market/` (CoinGecko client, cache, FX), `lib/safety.ts`, `lib/ranking.ts`, scan + mainnet preview endpoints, `actions/` (Blink + `actions.json`), Solana Pay request | All of `frontend/`: invoice page `/`, checkout `/pay/[id]`, receipt `/receipt/[id]`, 404/500, wallet provider, `lib/money`, `lib/pay`, `components/*`, CoinGecko brand assets and attribution |
| **Only owner of shared files** | `schema.prisma`, `common/enums/`, `env.validation.ts`, `app.module.ts`, `openapi.json` | `lib/constants.ts`, `components/ui/`, `components/common/`, `lib/contract` sync |
| **Later in the week** | Backend deploy, form answers (§3), submitting | Frontend deploy, fresh-browser QA run, Blink panel test, README screenshots, **demo video** |

**Where we meet (the only touch points):**

| Seam | Between | Agreement | Fixed by |
|---|---|---|---|
| HTTP contract | Emmanuel → cage4d | `openapi.json` → `lib/contract`. Endpoints land in the order the pages need them: `/fx` + `/invoices` Mon 7, quotes + status Tue 8, scan + preview Tue 8, receipts Wed 9 | Per endpoint |
| Error codes | Emmanuel → cage4d | Backend error codes map to plain messages in `frontend/lib/pay/constants.ts` | Mon 7 |

**Rules**
- Nobody edits the other person's folder without that person reviewing it.
- Only the backend computes prices or payment status. The frontend never re-ranks, re-prices or decides "paid".
- `market/` is the only code that calls CoinGecko.
- Each of us develops with our **own** claimed CoinGecko key (§2). Only the deployed backend holds the team lead's key.

---

## 5. Product Spec

### Screens
1. **Merchant invoice (`/`):** amount in **NGN / USD / EUR / GBP** + destination wallet + memo → backend creates an idempotent `PaymentIntent` with a unique Solana Pay `reference` → returns the checkout link `/pay/[id]`, a **Solana Pay QR** and a **Blink** URL.
2. **Buyer checkout (`/pay/[id]`):** buyer connects Phantom / Solflare → backend lists the wallet's tokens with CoinGecko prices → UI shows only tokens **worth at least the invoice**, sorted by safety then value, each with a plain-English badge ("Safe to pay with" / "Low liquidity, may cost more" / "Risky token").
3. **Locked quote (60 s):** picking a token locks exact integer base units (`BigInt`) and shows a countdown. Expired quotes block signing until refreshed.
4. **Pay:** one signature. Mainnet: swap to USDC into the merchant's account. Devnet: direct SOL/USDC transfer.
5. **Receipt (`/receipt/[id]`):** shown only after the **server** confirms on-chain. It shows fiat amount, token paid, USDC received, any overpay, the Solscan link and the attribution.

### Judge mode (the default) + mainnet wallet preview
Problem: CoinGecko prices **mainnet** tokens, and a judge's devnet wallet only holds devnet SOL/USDC, so the long-tail data would be invisible.

Fix, using two panels on `/pay/[id]`:
- **"Preview with a real wallet" (read-only, mainnet):** paste any mainnet address (or use a sample whale address) → `/onchain/wallets/{address}/balances?networks=solana` + token info → judges see the real long tail: hundreds of SPL tokens priced, with safety badges. No signing.
- **"Pay on devnet":** live CoinGecko mainnet prices/FX + a real devnet SOL/USDC transfer + faucet link. $0 cost, nothing mocked.

---

## 6. CoinGecko API (verified 4 Dec)

Base `https://pro-api.coingecko.com/api/v3`, header `x-cg-pro-api-key`. **All calls server-side.** Analyst plan: 500 RPM / 500k calls, free until 31 Dec.

| Endpoint | Powers | Notes |
|---|---|---|
| `GET /onchain/wallets/{address}/balances?networks=solana` | Wallet scan + mainnet preview | **Analyst+ only.** One call returns balance, `price_usd`, `value_usd`, `h24_price_change_percentage`, `total_reserve_in_usd` (pool liquidity). `per_page` ≤ 100. Price may be `null` → mark "can't price" |
| `GET /onchain/simple/networks/solana/token_price/{addresses}` | Re-price the chosen token at quote time | Up to **100** addresses. Add `include_24hr_price_change=true&include_total_reserve_in_usd=true` |
| `GET /onchain/networks/solana/tokens/{address}/info` | **Safety badge** | `gt_score`, `mint_authority`, `freeze_authority`, `is_honeypot`, `holders.distribution_percentage.top_10` (Beta). One call per token, so check the top 8 up front and the rest on expand |
| `GET /simple/price?ids=usd-coin,solana&vs_currencies=usd,ngn,eur,gbp` | Fiat ↔ USDC conversion | |
| `GET /onchain/networks/solana/tokens/{address}` | Liquidity detail on expand (optional) | |

**Safety badge rules** (ours, stated in the UI): flag if mint or freeze authority is on, `is_honeypot` is true, top-10 holders > 50%, `gt_score` < 40, liquidity < $10k, or the 24h move is > 10%.

**Caching:** Redis 15–30 s for prices, 10 min for token info. 429s still use up credits, so back off and never retry in a tight loop.

---

## 7. Solana & Jupiter (verified 4 Dec)

### Settlement: Jupiter **Swap V2** (`/swap/v1` is deprecated)
- Use **`GET https://api.jup.ag/swap/v2/build`** with `x-api-key`. It returns **raw instructions**, so we build our own transaction and add our own instructions.
- Params we use: `inputMint`, `outputMint=USDC`, `amount`, `taker`, `destinationTokenAccount=<merchant USDC ATA>`, `slippageBps` (50–100).
- **Exact output, tested 4 Dec with `pnpm --filter anypay-backend preflight`:**
  - `/swap/v2/order?swapMode=ExactOut` **honours exact output** (asked for 1 USDC, got `outAmount=1000000`). But `/order` returns a finished transaction, so we can't add the Solana Pay `reference` to it.
  - `/swap/v2/build` **ignores `swapMode`**: `amount` is always the input.
  - Deprecated `/swap/v1/quote?swapMode=ExactOut` still answers, but don't build on it.
- **So we combine them:**
  1. Quote with `/order?swapMode=ExactOut&amount=<invoice USDC>` → the exact `inAmount` needed for the invoice.
  2. Build with `/build` ExactIn, `amount = inAmount × (1 + slippageBps)`, `destinationTokenAccount = merchant's USDC ATA` → add our `reference` instruction.
  3. Verify the merchant received **≥** the invoice. The receipt shows any small overpay.
- Add the Solana Pay **`reference`** as a read-only, non-signer key on an instruction we append (a 0-lamport self-transfer; the SPL Memo program rejects non-signer accounts, verified 5 Dec), never by editing Jupiter's swap instruction.
- Jupiter routes on **mainnet only**, so devnet uses a direct transfer (§5).

### Verification (server-side only, never trust the browser)
- Find the transaction by `findReference(connection, reference, { finality: 'confirmed' })`.
- **Mainnet swap:** `postTokenBalances − preTokenBalances` on the merchant's USDC ATA **≥** expected USDC minor units. **Never use `validateTransfer` on swaps.**
- **Devnet direct transfer:** the same `post − pre` check in `BigInt` on the transferred SOL or USDC, plus the reference key and no transaction error. We don't use `validateTransfer`: it needs `bignumber.js` decimals, and one helper then serves both networks (decided 5 Dec).
- Then write the `Receipt` and mark the intent paid (idempotent).

### Blinks
- Action endpoint `GET/POST /api/actions/pay/[id]` with the `@solana/actions` CORS headers.
- **`actions.json` at the domain root** of whichever domain serves the action.
- Blinks only **unfurl on X if registered in Dialect's Actions Registry**. Unregistered ones used to work on **dial.to**, but dial.to's deployment has been paused by its owner since early December 2026, and Phantom no longer renders Blinks. **Demo the Blink on our own checkout page**, rendered from `GET /api/actions/pay/{id}`. Apply for registration early, but don't depend on it.

### Library versions (deliberate)
- `@solana/web3.js@1` + `@solana/pay@0.2.x` are **pinned on purpose**: wallet-adapter and `@solana/actions` are built on web3.js v1. Latest is web3.js 3.x and `@solana/pay` 1.2 (built on `@solana/kit` 8). **Do not upgrade during the hackathon.**
- Integer math only: `BigInt` minor units for all fiat and token amounts.

---

## 8. Payment Edge Cases (each needs a defined behaviour)

| Case | Behaviour |
|---|---|
| Quote expires while the wallet is open | The transaction carries a short blockhash expiry. The server rejects payment against an expired quote → "Price changed, refresh" |
| Underpaid (merchant got < invoice) | Mark `PARTIAL`, show the shortfall, don't issue a paid receipt |
| Overpaid (slippage buffer) | Mark `PAID`, show the overpay on the receipt |
| Paid twice / double-click | Idempotent intent: the second payment is recorded and flagged, and nothing is double-counted |
| Wrong token or wrong recipient | Verification fails → `UNMATCHED`. Never mark paid |
| Token can't be priced or routed | Hide it from the picker with the reason ("No price" / "Can't swap") |
| RPC or CoinGecko down | Clear error, no silent fallback to stale or mock data |
| Merchant has no USDC ATA | Create it in the transaction (the buyer pays rent, shown in the quote) |

---

## 9. Stack & Repo (as it actually is)

- **pnpm monorepo:** `backend/` (`anypay-backend`), `frontend/` (`anypay-frontend`), `anypay.code-workspace`.
- **Backend:** NestJS 11, Prisma 7, Postgres 16, Redis, `@solana/web3.js@1`, `@solana/spl-token`, `@solana/pay@0.2`, `@solana/actions`. OpenAPI emitted with `pnpm openapi` (`openapi:check` in CI). Jest + Supertest + Testcontainers.
- **Frontend:** Next.js 16, React 19, Tailwind v4, `@base-ui/react`, `@tanstack/react-query`, wallet-adapter (Phantom/Solflare via Wallet Standard), `qrcode.react`. Typed Zod contract from `backend/openapi.json` via `pnpm contract`. *(`recharts` and `country-flag-icons` were removed.)*
- **Env:** `backend/.env.example` → `COINGECKO_API_KEY`, `SOLANA_DEVNET_RPC_URL`, `SOLANA_MAINNET_RPC_URL` (Helius; never use the public RPC while judges are testing), `JUPITER_API_KEY` (from developers.jup.ag/portal), `DATABASE_URL`, `REDIS_URL`, `OTEL_SERVICE_NAME=anypay-api`.
- **Rule:** after any API change run `pnpm openapi` (backend) then `pnpm contract` (frontend).

---

## 10. Decisions Needed (owner → date)

| Decision | Owner | By |
|---|---|---|
| ~~Hosting~~ **Decided: all on Vercel for staging.** Frontend + NestJS backend on Vercel; Postgres = **Neon** (`vercel install neon`), Redis = **Upstash** (`vercel install upstash`), both from the Vercel Marketplace, which injects the credentials as env vars. Map them to our `DATABASE_URL` / `REDIS_URL` (Upstash gives a TCP `rediss://` URL, which `ioredis` needs) | Emmanuel | ✅ |
| Which domain serves `/api/actions` + `actions.json` | Emmanuel | 6 Dec |
| ~~Jupiter exact-output~~ **Done 4 Dec:** `/order` ExactOut quote + `/build` ExactIn (§7) | Emmanuel | ✅ |
| USDC split + API-plan holder, in writing | Whole team | 8 Dec |
| ~~Teammates' names and roles~~ **Updated 7 Dec:** Emmanuel (backend) + cage4d (frontend); praiz left (§4) | Emmanuel | ✅ |
| cage4d's X handle (for the submission form) | cage4d | 8 Dec |

---

## 11. Plan (Mon 7 – Fri 11 Dec, two of us)

*Already on `staging` by 6 Dec: invoices, devnet + mainnet quotes, Jupiter routing and swap builder, funding, payment status, verification + sweep, receipts, RPC proxy, Prisma migration. Backend and frontend both deploy from `staging` on Vercel.*

| Day | Emmanuel (backend) | cage4d (frontend) |
|---|---|---|
| **Mon 7** | `market/` CoinGecko client + Redis cache, `GET /fx`; error-code list for the frontend | Read the Wallet recipe (to avoid copying it), contract sync, wallet provider, invoice screen `/` |
| **Tue 8** | Wallet balances + token info, `lib/safety.ts`, `lib/ranking.ts`, scan + mainnet preview endpoints | `/pay/[id]`: bill, wallet connect, token picker + badges, mainnet preview panel, attribution |
| **Wed 9** | Blink action + `actions.json`, Solana Pay transaction request | Quote countdown, sign & pay, payment status, faucet link, QR; `/receipt/[id]` + Solscan |
| **Thu 10** | Fix issues from QA, form answers (§3) | Error and outage states (§8), 404/500, fresh-browser QA on the live URLs, Blink panel test, README screenshots, record the demo |
| **Fri 11** | **Submit** (internal deadline) | Video final, credits |

---|---|---|---|
| **Fri 5** | Vercel staging, Neon + Upstash, Prisma schema (`PaymentIntent`, `QuoteSnapshot`, `Payment`, `Receipt`), `lib/money`, `POST /invoices`; agree `MarketService` interface | Read the Wallet recipe (to avoid copying it), contract sync, `lib/money`, wallet provider, invoice screen `/` | CoinGecko client + Redis cache, `GET /fx`, safety rules; agree `MarketService` interface |
| **Sat 6** | Quote engine (devnet, `BigInt`, 60 s lock); publish `QuoteService` | `/pay/[id]`: bill, wallet connect, token picker + badges, mainnet preview panel, attribution | Wallet balances + token info, scan + preview endpoints, ranking |
| **Sun 7** | Devnet transfer + `post − pre` delta verifier, receipts | Countdown, sign & pay, payment status, faucet link, QR | Routed-cost ranking (G2), Solana Pay transaction request |
| **Mon 8** | Jupiter V2 build + reference instruction + `postTokenBalances` verifier, RPC proxy | `/receipt/[id]` + Solscan, error and outage states (§8) | Blink action + `actions.json` |
| **Tue 9** | Deploy backend | Deploy frontend, 404/500 | Blink panel test, draft the demo script |
| **Wed 10** | Fix issues from QA | Fix issues from QA | Fresh-browser end-to-end on the live URLs, README screenshots, record the demo |
| **Thu 11** | Form answers, **submit** (internal deadline) | Polish | Video final, credits |

---

## 12. Definition of Done + Demo Script

**Done when** a judge, from the README alone, can on the live URL: create a ₦ invoice → preview a real mainnet wallet's priced, badged tokens → pay on devnet → see a server-verified receipt with a Solscan link, with attribution visible at every data point and no keys anywhere in git history.

**3-minute video:**
1. **0:00–0:20** The problem: a Lagos merchant wants naira prices, the buyer holds random tokens.
2. **0:20–0:50** Create a ₦25,000 invoice → link, QR and Blink.
3. **0:50–1:40** Buyer view: tokens that can cover the bill, with safety badges (call out the CoinGecko data and attribution) → mainnet preview of a real wallet.
4. **1:40–2:30** Pick a token → 60 s quote → one signature → server-verified receipt → Solscan.
5. **2:30–2:50** The same invoice paid from its Blink (shown on our checkout page; dial.to is paused).
6. **2:50–3:00** Team + "built on CoinGecko API and Solana".

---

## 13. Pre-Submission Checklist

- [ ] Lead with invoice/settlement/verification, not the wallet scan (§0)
- [ ] Attribution with the Brand Kit logo + link on every data screen
- [ ] README: setup, `.env.example`, "How CoinGecko API is used", "How Solana is used", 2–4 screenshots/GIFs, "Built during the hackathon", credits
- [ ] Live frontend + backend tested end to end on devnet from a fresh browser
- [ ] Mainnet preview works on a real address
- [ ] No API keys or `.env` in git **history** (`git log -p | grep -i key` clean)
- [ ] No mocked prices or fake data
- [ ] Demo ≤ 3 min, public link
- [ ] Form answers drafted (§3), all teammates' X handles collected
- [ ] USDC split + API-plan holder agreed in writing
- [ ] Team lead's Solana wallet connected on Superteam Earn
- [ ] Submitted **once**, before **15 Dec 23:59 UTC (16 Dec 00:59 WAT)**. Target: 11 Dec

---

## Sources (checked 4 Dec 2026)

- Listing (rules, submission form, prizes): https://superteam.fun/earn/listing/long-tail-consumer-apps-with-coingecko-data
- Hackathon page + FAQ: https://superteam.fun/earn/hackathon/long-tail
- Builder Kit + Wallet recipe: https://faint-thicket-5vqq.here.now/recipes/consumer-wallet/
- Attribution guide: https://brand.coingecko.com/resources/attribution-guide
- Wallet balances: https://docs.coingecko.com/reference/wallet-token-balances
- Onchain token price: https://docs.coingecko.com/reference/onchain-simple-price
- Token info (security): https://docs.coingecko.com/reference/token-info-contract-address
- Jupiter Swap V2 + `/build`: https://developers.jup.ag/docs/swap.md · https://developers.jup.ag/docs/swap/build.md
- Solana Actions & Blinks: https://solana.com/developers/docs/tools/actions
- Excluded countries: https://support.coingecko.com/hc/en-us/articles/51759637961881-Excluded-Countries-List

**Unverified:** native Blink unfurling on X in 2026 (only an unofficial source).

**Health check:** run `pnpm --filter anypay-backend preflight` any time. It checks CoinGecko, both Helius RPCs and Jupiter with the keys in `backend/.env`, read-only.
