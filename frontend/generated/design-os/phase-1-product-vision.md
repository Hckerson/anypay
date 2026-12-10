# Phase 1 — Product Vision

*AnyPay Design OS · v1.0 · 5 Dec 2026 · Fifth-generation spec · Next: [Phase 2 — Experience Maps](phase-2-experience-maps.md)*

This document is the single source of truth for what AnyPay is and why. Every later phase traces back to an ID defined here (personas `PER-*`, jobs `JTBD-*`, rules `BR-*`, invariants `INV-*`, generations `G1`–`G5`). Upstream source: `docs/TEAM_BRIEFING.md` (wins on any conflict about hackathon rules).

---

## 1. Business Vision

A vendor anywhere names a price in their own currency and gets paid in a stable dollar asset by anyone, holding anything, through any surface — and every payment is provable without trusting the vendor, the buyer, or AnyPay.

## 2. Product Purpose

AnyPay turns a fiat price into a payment that any Solana token can settle, locks the price long enough to sign, settles into USDC, and proves the settlement on-chain before anyone is told it happened.

## 3. The Problem, in Computational Frames

| Stage | Real world | Computation |
|---|---|---|
| **Symptom** | A Lagos vendor quotes ₦25,000 in a DM. The buyer holds BONK, JUP and some dust. The sale stalls on "how much is that in…", or closes with a volatile or illiquid token, and proof is a screenshot. | `price: Amount<NGN>`, `balance: Map<Mint, Amount<Mint>>`, `paid?: Screenshot → Bool`. No common unit; the predicate reads attacker-controlled evidence. |
| **Diagnosis** | Four things are missing. | **DX1** no conversion `f(Amount<NGN>, Mint, t) → Amount<Mint>` · **DX2** no time-bound commitment between quote and signature (race) · **DX3** no asset-quality gate (garbage in) · **DX4** no independent verification (trust sits on the client). |
| **Fix** | Invoice → scan → quote → settle → verify. | Each stage closes one diagnosis (see §9 Generations). |
| **Result** | Vendor gets at least the invoiced USDC with a receipt anyone can check. | The invariants in §11 hold for every payment. |

## 4. Business Goals

| ID | Goal | Horizon |
|---|---|---|
| BG-1 | Win a top-3 place in the Long Tail hackathon, Consumer Apps track | Submit by 11 Dec 2026 (hard deadline 15 Dec 23:59 UTC) |
| BG-2 | Make CoinGecko long-tail on-chain data the engine of every payment decision, not a decoration | Every quote, badge and preview |
| BG-3 | Be usable by someone new to crypto without help (track lens) | Hackathon build |
| BG-4 | Become the default way social-commerce vendors in Nigeria accept crypto | Post-hackathon (G3–G4) |
| BG-5 | Become a payment surface machines and chats can pay as easily as people | G5 |

## 5. Value Proposition

- **Vendor:** "Price in naira. Get dollars. Know you got paid." — at least the invoiced USDC, verified, with a link you can drop in any chat.
- **Buyer:** "Pay with whatever you hold." — see which of your tokens cover the bill, what each really costs, and whether it is safe, then sign once.
- **Judge / evaluator:** a real, unmocked end-to-end payment on devnet plus a live view of real mainnet long-tail data.

## 6. Competitive Positioning

Benchmarked on features and flows only.

| Reference | What it does well | Where AnyPay differs |
|---|---|---|
| Paystack Payment Links | Naira-native links, familiar to Nigerian vendors | Buyer pays in any Solana token; settlement is a stable dollar asset; proof is on-chain |
| Stripe Payment Links | Reusable links, ledger, refunds, statements | No card rails, no chargebacks, no custody; payer can be a chat or a machine (G5) |
| Solana Pay checkouts | Wallet-native QR payments with a `reference` | Fiat pricing, any-token input via Jupiter, locked quotes, safety gate, server verification |
| Builder Kit *Wallet interface* recipe | Prices a wallet, shows safety badges | **We must not be this recipe re-skinned.** AnyPay leads with invoice → quote → settle → verify → receipt; the wallet scan is a supporting step |

## 7. Personas

### Primary

| ID | Persona | Context | Primary jobs |
|---|---|---|---|
| **PER-V** | **Social-commerce vendor** (Ada, 27, sells skincare on Instagram and WhatsApp from Lagos) | Takes orders in DMs, prices in naira, wants dollars, already has a Phantom wallet, mobile-first | JTBD-1, JTBD-4, JTBD-6, JTBD-7 |
| **PER-B** | **Buyer** (Tunde, 31, holds a mix of SPL tokens from trading) | Clicks a link or Blink in a chat; may be new to swapping; mobile or desktop | JTBD-2, JTBD-3 |

### Secondary

| ID | Persona | Context | Primary jobs |
|---|---|---|---|
| **PER-J** | **Hackathon judge** | Evaluates from the README on a fresh browser with a devnet wallet; has ~10 minutes | JTBD-5 |
| **PER-M** | **Machine payer** (an agent or service paying for a resource) | No UI; speaks HTTP; G5 | JTBD-8 |

### Internal / operational

| ID | Persona | Context | Primary jobs |
|---|---|---|---|
| **PER-O** | **Operator** (team member on call) | Watches health, CoinGecko credit use, RPC errors, unmatched payments | JTBD-9 |

## 8. Jobs To Be Done

| ID | When… | I want to… | So I can… | Persona | Gen |
|---|---|---|---|---|---|
| JTBD-1 | a customer agrees to buy | send a request for an exact naira amount | get paid without doing currency maths | PER-V | G1 |
| JTBD-2 | I receive a payment request | see which of my tokens can pay it and what each really costs | pay without overpaying or using a risky token | PER-B | G1, G2 |
| JTBD-3 | I have chosen a token | lock the price and pay in one step | not be surprised by a moving price | PER-B | G1 |
| JTBD-4 | the buyer says "sent" | know it really arrived and how much | release the goods with confidence | PER-V | G1 |
| JTBD-5 | I judge the project | run it end to end and see real long-tail data | score it fairly in minutes | PER-J | G1 |
| JTBD-6 | I sell the same items repeatedly | post one link or Blink that keeps working | stop creating an invoice per order | PER-V | G3 |
| JTBD-7 | money arrives | have it split, refunded or moved toward naira as I decide | run my business, not my wallet | PER-V | G4 |
| JTBD-8 | an automated client needs a paid resource | pay it programmatically against the same price and proof | buy without a human | PER-M | G5 |
| JTBD-9 | something fails | see what failed and why, without guessing | fix it before a judge or customer notices | PER-O | G1 |

## 9. The Five Generations

AnyPay's scope is defined as five generations. Each is defined by **what the system knows** that the previous one did not. All five are specified; build scheduling lives only in [Phase 8](phase-8-implementation-roadmap.md).

| Gen | Shift | Symptom it answers | Diagnosis | Fix (computation) | Result |
|---|---|---|---|---|---|
| **G1** | **Knows the price** | No common unit between price and balance; no proof | DX1–DX4 | `invoice → scan → quote(BigInt, 60 s) → settle(1 signature) → verify(findReference)` | INV-1…INV-5 |
| **G2** | **Knows the route** | Spot price × balance hides what selling a long-tail token actually costs; small balances cannot pay | `value = balance × spot` is the wrong cost function | `cost(m) = order(m→USDC, ExactOut, invoice).inAmount × spot(m)`; `premium(m) = cost/invoiceUsd − 1`; rank by safety then premium; intents accept several payments (top-up) | INV-6, INV-7 |
| **G3** | **Knows the vendor** | Invoices are orphans: no history, no reuse, no owner | No `Vendor` entity; identity = a typed address | Sign-In With Solana (signed nonce → session); `Vendor`; ledger; reusable `PayLink` (fixed or open amount) each with a Blink | INV-8 |
| **G4** | **Knows the settlement** | Vendor thinks in naira, holds USDC; mistakes can't be reversed; shared sales need manual splits | System stops at "it arrived" | `SettlementRule.splits` (Σ bps = 10 000); refund as a vendor-signed transaction; off-ramp behind a provider interface; period statements | INV-9, INV-10 |
| **G5** | **Knows the counterparty** | Only a browser wallet can pay; proof lives only in our database; risk thresholds are opaque constants | Surface bound to one client; proof bound to one store | One intent, many surfaces (web, QR, Blink, HTTP 402 machine payment); receipts signed by AnyPay and verifiable against chain without our DB; risk thresholds as named, versioned config with per-payment input logs | INV-11, INV-12 |

## 10. Business Rules

| ID | Rule | Source |
|---|---|---|
| BR-1 | Invoice currencies: NGN, USD, EUR, GBP. Settlement asset: USDC. | Brief §5 |
| BR-2 | All money is integer minor units (`BigInt`). A CoinGecko decimal becomes an integer at exactly one boundary, rounding in the vendor's favour. | Brief §7 |
| BR-3 | A quote is locked for 60 s. An expired quote can't be signed or accepted. | Brief §5 |
| BR-4 | Payment status is decided only by the server, from chain data. The browser never writes status. | Brief §7 |
| BR-5 | Mainnet settles by Jupiter swap into the vendor's USDC account; devnet settles by direct SOL/USDC transfer. | Brief §7 |
| BR-6 | Tokens without a price or route are hidden from payment selection with the reason. | Brief §8 |
| BR-7 | Safety rules: flag mint/freeze authority on, honeypot, top-10 holders > 50 %, `gt_score` < 40, liquidity < $10k, 24 h move > 10 %. The rules are stated to the user. | Brief §6 |
| BR-8 | No mocked or fabricated prices, anywhere, including the demo. Outage → clear error, never stale or fake data. | Brief §2, §8 |
| BR-9 | Every surface that shows CoinGecko-derived data carries attribution linked to the CoinGecko API page. | Brief §3 |
| BR-10 | API keys exist only on the backend. | Brief §2 |
| BR-11 | Invoices are idempotent: the same creation request never creates two intents; a second payment to a paid intent is recorded and flagged, never double-counted. | Brief §8 |
| BR-12 | No jargon in user-facing language ("Pay ₦25,000 with your BONK", not "ExactIn via route"). | Brief §1 |
| BR-13 (G2) | A token's ranking uses its routed cost, not its spot value. Route lookups are capped per checkout. | Gen 2 |
| BR-14 (G3) | A vendor is identified only by a wallet signature. No email or password for vendors. | Gen 3 |
| BR-15 (G4) | Split shares sum to exactly 10 000 basis points; refunds never exceed the amount received. | Gen 4 |
| BR-16 (G5) | A portable receipt is valid only if its AnyPay signature verifies and the referenced transaction exists on-chain with matching amounts. | Gen 5 |

## 11. Invariants (testable)

| ID | Invariant | Closes | Gen |
|---|---|---|---|
| INV-1 | ∀ intent with status PAID: Σ USDC delta on the vendor's account ≥ invoiced minor units | DX1 | G1 |
| INV-2 | ∀ accepted payment: signed before `quote.expiresAt` | DX2 | G1 |
| INV-3 | ∀ token offered for payment: priced ∧ routable ∧ safety level ≠ null | DX3 | G1 |
| INV-4 | ∀ receipt: ∃ an on-chain transaction found by the intent's `reference`; no client call can change status | DX4 | G1 |
| INV-5 | ∀ intent: count(PAID transitions) ≤ 1; later payments are recorded as duplicates | — | G1 |
| INV-6 | ∀ token offered: premium is known before selection | — | G2 |
| INV-7 | ∀ intent with multiple payments: status derives from Σ deltas, each payment found by its own reference | — | G2 |
| INV-8 | ∀ vendor-scoped read or write: the session's wallet signed a fresh nonce | — | G3 |
| INV-9 | ∀ receipt with a settlement rule: Σ split amounts = received delta | — | G4 |
| INV-10 | ∀ intent: Σ refunds ≤ Σ received | — | G4 |
| INV-11 | ∀ payer type (web, QR, Blink, machine): same intent, same verifier, same invariants | — | G5 |
| INV-12 | ∀ portable receipt: verifiable with AnyPay's public key + chain, without AnyPay's database | — | G5 |

## 12. Success Metrics & KPIs

| Metric | Definition | Target (hackathon) |
|---|---|---|
| **North Star** | **Verified payments**: intents reaching PAID by server verification | ≥ 1 per judge session; demo runs clean 3/3 times |
| Time to pay | Checkout open → receipt | < 60 s on devnet |
| Quote success | Quotes signed before expiry / quotes created | ≥ 80 % |
| Coverage | Share of a sample mainnet wallet's tokens that are priced and badged | Reported in README |
| Judge completion | Judges who complete the Definition of Done from the README alone | 100 % in a fresh-browser test |
| Unmatched rate | Intents in UNMATCHED / intents with a detected payment | 0 in demo |
| CoinGecko efficiency | Credits per checkout | ≤ 12 (1 balances + ≤ 8 token info + 1 price + 1 FX + 1 re-price) |
| Post-hackathon (G3+) | Active vendors per week, repeat-link payments | Defined at G3 kickoff |

## 13. Governance

- **Owner:** team lead `@Hckerson` (single submitter, prize recipient).
- **Spec authority:** `docs/TEAM_BRIEFING.md` for hackathon rules; this design OS for product behaviour; `frontend/.claude/CLAUDE.md` and `backend/.claude/CLAUDE.md` for code conventions (they override this OS on any conflict).
- **Change control:** features change only by explicit instruction naming them; build state is recorded in Phase 8 only.
- **Data truth:** CoinGecko (prices, FX, safety), Solana RPC via Helius (balances on devnet, transactions), Jupiter (routes).

## 14. Platform Constraints

- Solana only; `@solana/web3.js@1` + `@solana/pay@0.2` pinned (wallet-adapter and `@solana/actions` depend on v1).
- Jupiter routes mainnet only; devnet has no swaps.
- CoinGecko wallet balances endpoint is Analyst-tier and mainnet-only; 500 RPM; 429s still consume credits.
- Transaction size limit 1 232 bytes: one swap per transaction, so multi-token payment is sequential (G2).
- Blinks unfurl natively on X only when registered with Dialect; dial.to used to work without registration but is paused by its owner (Dec 2026), so the checkout page renders the Blink itself.
- Hosting: Vercel (frontend and backend), Neon Postgres, Upstash Redis.
- Hackathon key is personal to the team lead; only the deployed backend holds it.

## 15. Product Principles

1. **Prove, don't promise.** Nothing is "paid" until the chain says so.
2. **Say the real cost.** Show what a payment costs in the buyer's terms, including premium and fees, before they commit.
3. **Plain words.** Talk about bills, tokens and dollars, never routes, mints or slippage bps.
4. **Fail loud, never fake.** When data is missing, say so; never fill the gap with a guess.
5. **One signature.** Each payment step asks the buyer to sign once.
6. **Safe by default.** Risky tokens can be visible but are never the suggested choice.
7. **The vendor's numbers reconcile.** Every amount on a receipt can be traced to an on-chain delta.

## 16. Implementation Philosophy

- Backend owns every external call, every number and every status; the frontend renders and asks.
- Integer money end to end; one decimal-to-integer boundary, tested in isolation.
- Contract-first: backend DTOs → `openapi.json` → generated Zod in `frontend/lib/contract`.
- Each generation is additive: G2–G5 extend G1 entities, never replace them.
- Observability before features: every external call is timed, logged and counted.

## 17. Non-Goals

- Custody of funds (AnyPay never holds keys or balances).
- Card or bank rails.
- Chains other than Solana.
- A token exchange or trading UI.
- Chargebacks or buyer disputes (refunds are vendor-initiated, G4).
- Learned / ML risk models (G5 risk is tunable rules, not a model).
- Rust / Anchor programs.

## 18. Future Scalability Considerations

- Designed for 10 000 invoices/day: CoinGecko responses cached (prices 15–30 s, token info 10 min) and shared across checkouts; verification runs as a polling worker with backoff, not per-request.
- Credits scale with checkouts, not invoices: cap route and token-info lookups per checkout.
- Status changes are events (G3), so the ledger, Blinks and machine payers subscribe instead of polling the chain.
- More fiat currencies and more settlement assets are data, not code (enum + FX pair).

## Assumptions

- A1: The persona is a Lagos social-commerce vendor (owner-approved 4 Dec), extending the brief's "Lagos merchant".
- A2: Invoices do not expire by default; quotes do. An optional invoice expiry is a G3 PayLink setting.
- A3: The Blink action is served from whichever domain is chosen on 6 Dec (open decision in the brief); this OS specifies behaviour, not the host.
- A4: The x402-style machine payment flow (G5) and NGN off-ramp providers (G4) are unverified as of 5 Dec 2026 and are specified as interfaces.
