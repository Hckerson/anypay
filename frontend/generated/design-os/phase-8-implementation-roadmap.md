# Phase 8 — Implementation Roadmap

*AnyPay Design OS · v1.0 · 5 Dec 2026 · Prev: [Phase 7b](phase-7b-backend-architecture.md) · Next: [Phase 9](phase-9-qa-checklist.md)*

The only place build status lives. Phases 1–7b record intent; this file records progress. Nothing is removed for being unbuilt: unbuilt work is **Specified**, **Scheduled** or **Deferred**.

---

## 1. Development Phases

| Dev phase | Content | Window |
|---|---|---|
| D1 — Hackathon core | All of G1 + G2 routed-cost ranking | 5–11 Dec 2026 (submit 11 Dec; hard deadline 15 Dec 23:59 UTC) |
| D2 — Buffer & polish | Fixes from fresh-browser runs, README, video | 12–15 Dec |
| D3 — Vendor (G3) | SIWS, ledger, pay links, events | After 22 Dec (results) |
| D4 — Settlement (G4) | Splits, refunds, statements, cash-out (after provider research) | After D3 |
| D5 — Counterparty (G5) | Portable receipts, verifier, machine payments (after x402 research) | After D4 |

## 2. Priority Order (D1)

1. Money boundary + Prisma models + FX + create invoice (everything depends on them)
2. Market client (balances, prices, token info) + safety rules + scan
3. Devnet quote → transfer → verification → receipt (the Definition of Done path)
4. Checkout UI + receipt UI + attribution + network disclosure
5. Mainnet preview (long-tail story for judges)
6. Mainnet Jupiter path (order ExactOut → build ExactIn → delta verifier)
7. G2 routed premium
8. Blink + `actions.json` + Solana Pay QR transaction request
9. Error states (brief §8), outage handling
10. Deploy, fresh-browser E2E, README, video

## 3. Sprint Breakdown (D1, daily)

Ownership (from 7 Dec: Emmanuel owns all of `backend/`; cage4d owns all of `frontend/`, QA and the video) is defined once in `docs/TEAM_BRIEFING.md` §4 "Who owns what" and its day plan in §11; the table below is the work, the brief is who does it.

| Day | Backend (Emmanuel) | Frontend / demo |
|---|---|---|
| Fri 5 | Vercel staging, Neon + Upstash, Prisma models, `lib/money`, CoinGecko client + cache, `GET /fx`, `POST /invoices`, `@ApiEnvelope` on all | Contract sync, `components/ui` primitives needed by P-01, `lib/money`, P-01 (S-01.*), wallet provider |
| Sat 6 | Scan (balances + safety + ranking), token safety endpoint, quote engine (devnet), preview scan | P-02: S-02.1–S-02.3, S-02.7, attribution S-X.1, network S-X.2 |
| Sun 7 | Devnet transaction + verifier worker + receipts | S-02.4 countdown/quote, S-02.5 status, S-02.8 funding, QR |
| Mon 8 | Jupiter order/build + reference self-transfer + delta verifier; G2 cost endpoint | P-03 receipt, error states (S-X.3, brief §8), G2 premium copy |
| Tue 9 | Blink actions + `actions.json` + Solana Pay transaction request, deploy backend | Deploy frontend, Blink panel test, P-13/P-14 |
| Wed 10 | Fresh-browser E2E on live URLs, fixes | README (setup, endpoints, screenshots), record demo |
| Thu 11 | **Submit** | Final video, credits |

## 4. Milestones

| ID | Milestone | Exit criterion | Date |
|---|---|---|---|
| M1 | Invoice exists | `POST /invoices` returns link + reference; P-01 shares it | 5 Dec |
| M2 | Long tail visible | Preview of a real mainnet wallet shows ranked, badged tokens with attribution | 6 Dec |
| M3 | Devnet paid | A devnet payment reaches PAID by server verification; receipt with Solscan link | 7 Dec |
| M4 | Mainnet path proven | One small real mainnet payment (team wallet) verified by delta | 8 Dec |
| M5 | Every surface | Blink and QR both pay an invoice | 9 Dec |
| M6 | Judge-ready | Definition of Done passes from README on a fresh browser | 10 Dec |
| M7 | Submitted | Superteam form submitted once | 11 Dec |

## 5. Dependencies

- Contract types depend on backend `@ApiEnvelope` → frontend can stub against contract shapes only after `pnpm openapi` + `pnpm contract`.
- Blink hosting depends on the 6 Dec domain decision.
- G3 depends on vendor sessions (SIWS); G4 refunds depend on G3 ownership; G4 cash-out depends on provider research; G5 machine payments depend on x402 research.
- Mainnet M4 needs a funded team wallet (tiny amount) and the Jupiter key.

## 6. Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| CoinGecko 429 during judging | Medium | High | Caching per §6 of 7b; credit cap per checkout; back off; preview throttled |
| Jupiter `/build` behaviour changes | Low | High | Preflight script before demo; devnet path independent of Jupiter |
| Vercel serverless can't keep a worker alive | High | Medium | Verification triggered on status poll + Vercel Schedules sweep (7b §5) |
| Float creeping into money | Medium | High | Single boundary in `lib/money`; property tests; lint review |
| Being judged a re-skinned Wallet recipe | Medium | Critical | Lead with invoice → settle → verify (brief §0); never copy recipe code |
| Judge's wallet on wrong network | High | Medium | Network disclosure; wallet network hints; faucet guidance |
| Blink not unfurling on X (dial.to paused, Phantom dropped Blinks) | High | Low | Render the Blink on our checkout page |
| Scope creep from G3–G5 | Medium | High | Statuses below; D1 is G1 + G2 cost only |

## 7. Technical Debt Prevention

- Contract regenerated after every DTO change (`pnpm contract:check` before every merge).
- No `Endpoint<unknown>`: every controller method has `@ApiEnvelope`.
- No inline constants: lint + review against `lib/constants.ts` / `common/enums/`.
- Fixtures for tests come from recorded real responses only.
- Every invariant has a named test before its feature is marked **Verified**.

## 8. Testing Strategy

- Backend: see [Phase 7b §8](phase-7b-backend-architecture.md).
- Frontend unit (Vitest): `lib/money`, `lib/pay/urls`, `quote-clock`, error-code mapping.
- Frontend component: token selector semantics (IC-07), countdown announcements (IC-10), sign disabled reasons (IC-11).
- E2E: one devnet happy path (create → preview → pay → receipt), one expiry path, one outage path. Run one at a time on this machine (heavy-job rule).

## 9. Deployment Readiness

- [ ] Env validated on both deploys; no keys in git history
- [ ] `actions.json` reachable at the chosen domain root
- [ ] Helius RPC (not public RPC) on both networks
- [ ] Vercel Schedules sweep active
- [ ] `LIVE_ENABLED` decided for the judged deployment
- [ ] Preflight green on the day

---

## 10. Build Status

Vocabulary: **Specified · Scheduled · In progress · Built · Verified · Deferred** (Deferred carries reason + revisit trigger). As of 5 Dec 2026 nothing is Built.

Revisit triggers used below: **T-D3** = after results on 22 Dec 2026; **T-PR** = provider research complete (G4 off-ramp); **T-X4** = x402 research complete; **T-D1** = if D1 lands before 10 Dec.

### Flows

| ID | Status | Note |
|---|---|---|
| F-01 Create invoice | Scheduled (Fri 5) | |
| F-02 Pay invoice | Scheduled (Sat 6–Mon 8) | G2 premium included |
| F-03 Verification → receipt | Scheduled (Sun 7–Mon 8) | |
| F-04 Blink | Scheduled (Tue 9) | |
| F-05 Mainnet preview | Scheduled (Sat 6) | |
| F-06 Devnet funding | Scheduled (Sun 7) | |
| F-07 Quote expiry | Scheduled (Sun 7) | |
| F-08 Top-up | Deferred | Reason: multi-payment UX + per-quote reference verification exceed D1; trigger T-D3 |
| F-09 SIWS | Deferred | G3; T-D3 |
| F-10 Manage pay links | Deferred | G3; T-D3 |
| F-11 Pay a pay link | Deferred | G3; T-D3 |
| F-12 Ledger | Deferred | G3; T-D3 |
| F-13 Splits | Deferred | G4; after G3 |
| F-14 Refund | Deferred | G4; after G3 |
| F-15 Cash out | Deferred | G4; T-PR |
| F-16 Statements | Deferred | G4; after G3 |
| F-17 Machine payment | Deferred | G5; T-X4 |
| F-18 Verify portable receipt | Deferred | G5; T-D1 (optional early) else after G4 |
| F-19 Outage recovery | Scheduled (Mon 8) | |

### Pages

| ID | Status | Note |
|---|---|---|
| P-01 Invoice creator | Scheduled (Fri 5) | |
| P-02 Checkout | Scheduled (Sat 6–Mon 8) | |
| P-03 Receipt | Scheduled (Mon 8) | S-03.4/S-03.5 deferred with G4/G5 |
| P-04 Pay link | Deferred | G3; T-D3 |
| P-05 Verifier | Deferred | G5; T-D1 / after G4 |
| P-06 Sign-in | Deferred | G3; T-D3 |
| P-07 Ledger | Deferred | G3; T-D3 |
| P-08 Invoice detail | Deferred | G3; T-D3 |
| P-09 Pay links | Deferred | G3; T-D3 |
| P-10 Settlement settings | Deferred | G4 |
| P-11 Statements | Deferred | G4 |
| P-12 Cash out | Deferred | G4; T-PR |
| P-13 404 | Scheduled (Tue 9) | |
| P-14 500 | Scheduled (Tue 9) | |

### Sections

| ID | Status | ID | Status |
|---|---|---|---|
| S-X.1 Attribution | Scheduled (Sat 6) | S-03.4 Refund history | Deferred (G4) |
| S-X.2 Network disclosure | Scheduled (Sat 6) | S-03.5 Portable proof | Deferred (G5; T-D1) |
| S-X.3 Outage notice | Scheduled (Mon 8) | S-04.1 Link identity | Deferred (G3) |
| S-01.1 Invoice terms | Scheduled (Fri 5) | S-05.1 Verifier | Deferred (G5) |
| S-01.2 Destination | Scheduled (Fri 5) | S-06.1 Wallet sign-in | Deferred (G3) |
| S-01.3 Share outputs | Scheduled (Fri 5; QR Sun 7) | S-07.1 Attention summary | Deferred (G3) |
| S-02.1 Bill summary | Scheduled (Sat 6) | S-07.2 Invoice collection | Deferred (G3) |
| S-02.2 Wallet connection | Scheduled (Fri 5) | S-07.3 Live updates | Deferred (G3) |
| S-02.3 Token options | Scheduled (Sat 6; premium Mon 8) | S-08.1 Payment history | Deferred (G3) |
| S-02.4 Locked quote | Scheduled (Sun 7) | S-08.2 Refund | Deferred (G4) |
| S-02.5 Payment progress | Scheduled (Sun 7) | S-08.3 Invoice lifecycle | Deferred (G3) |
| S-02.6 Top-up | Deferred (G2; T-D3) | S-09.1 Link collection | Deferred (G3) |
| S-02.7 Mainnet preview | Scheduled (Sat 6) | S-09.2 Link editor | Deferred (G3) |
| S-02.8 Devnet funding | Scheduled (Sun 7) | S-10.1 Split rule | Deferred (G4) |
| S-03.1 Verification status | Scheduled (Mon 8) | S-11.1 Period totals | Deferred (G4) |
| S-03.2 Amount reconciliation | Scheduled (Mon 8) | S-11.2 Export | Deferred (G4) |
| S-03.3 On-chain proof | Scheduled (Mon 8) | S-12.1 Cash-out | Deferred (G4; T-PR) |

### Interaction contracts

| ID | Status | ID | Status |
|---|---|---|---|
| IC-01 Amount input | Scheduled (Fri 5) | IC-17 Explorer link | Scheduled (Mon 8) |
| IC-02 Currency selector | Scheduled (Fri 5) | IC-18 Portable export | Deferred (G5) |
| IC-03 Wallet address | Scheduled (Fri 5) | IC-19 Pay link continue | Deferred (G3) |
| IC-04 Create submit | Scheduled (Fri 5) | IC-20 Verifier submit | Deferred (G5) |
| IC-05 Share actions | Scheduled (Fri 5) | IC-21 Sign-in signature | Deferred (G3) |
| IC-06 Wallet connect | Scheduled (Fri 5) | IC-22 Ledger filters | Deferred (G3) |
| IC-07 Token selector | Scheduled (Sat 6) | IC-23 Pagination/period | Deferred (G3) |
| IC-08 Risk acknowledgement | Scheduled (Sat 6) | IC-24 Refund | Deferred (G4) |
| IC-09 Safety disclosure | Scheduled (Sat 6) | IC-25 Cancel invoice | Deferred (G3) |
| IC-10 Countdown | Scheduled (Sun 7) | IC-26 Link state | Deferred (G3) |
| IC-11 Sign & pay | Scheduled (Sun 7) | IC-27 Link editor | Deferred (G3) |
| IC-12 Quote refresh | Scheduled (Sun 7) | IC-28 Split editor | Deferred (G4) |
| IC-13 Status tracker | Scheduled (Sun 7) | IC-29 Statement download | Deferred (G4) |
| IC-14 Top-up continue | Deferred (G2; T-D3) | IC-30 Cash-out start | Deferred (G4; T-PR) |
| IC-15 Preview submit | Scheduled (Sat 6) | IC-31 Network toggle | Scheduled (Fri 5) |
| IC-16 Copy value | Scheduled (Fri 5) | IC-32 Outage retry | Scheduled (Mon 8) |

### Backend modules ([Phase 7b](phase-7b-backend-architecture.md))

| Module | Status |
|---|---|
| `lib/money`, `lib/safety`, `lib/ranking` | Scheduled (Fri 5–Sat 6) |
| market, invoices, checkout, preview | Scheduled (Fri 5–Sat 6) |
| settlement (devnet), verification, receipts | Scheduled (Sun 7) |
| routing + settlement (mainnet), G2 cost | Scheduled (Mon 8) |
| actions, solana-pay transaction request | Scheduled (Tue 9) |
| vendor-auth, vendor (ledger, links, events) | Deferred (G3; T-D3) |
| settlement rule, refunds, statements | Deferred (G4) |
| offramp | Deferred (G4; T-PR) |
| receipts signing + verify | Deferred (G5; T-D1) |
| machine | Deferred (G5; T-X4) |
