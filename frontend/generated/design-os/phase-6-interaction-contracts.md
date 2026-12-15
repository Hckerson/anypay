# Phase 6 — Interaction Contracts

AnyPay Design OS · Version 1.0 · Generated 2026-12-12

Previous: [Phase 5 — Section Blueprints](phase-5-section-blueprints.md) · Next: [Phase 7 — Frontend Architecture](phase-7-frontend-architecture.md)

One contract per interactive element the pages in [Phase 4](phase-4-page-blueprints.md) need. Contracts define behaviour only: which element type it is (because keyboard and ARIA follow from the type), what it takes, what states it has, and how it fails. Which components realise them, how they are grouped and how they look is decided when each page is built.

Contract IDs (`C01`–`C50`; C49 and C50 were split out of C44 and C40 so each contract covers one element) are stable; [Phase 8](phase-8-implementation-roadmap.md) carries a build status for each and [Phase 9](phase-9-qa-checklist.md) checks each. Sections are cited by the IDs fixed in Phase 4 (`P01-S3`, `X-S1`, …). Flows (`F*`, `S*`), errors (`E-*`) and rules (`V-BR*`) come from Phases 1 and 2.

**Baseline for every contract** (not repeated below):

- WCAG 2.2 AA. Every target is at least 24 × 24 CSS px (2.5.8) and at least 44 × 44 px on touch (pagecraft responsive rule). Focus is always visible and never fully obscured (2.4.11). No action requires dragging (2.5.7). No cognitive test to authenticate (3.3.8). Information already entered is never asked for twice in one flow (3.3.7).
- Patterns follow the WAI-ARIA Authoring Practices Guide (APG). Native HTML elements are used first; ARIA only adds what native semantics lack.
- Status is never conveyed by colour alone: every state has text (see Status label rules).
- Copy comes from the named constants; a string used twice lives in `lib/constants.ts` or `lib/<feature>/constants.ts`.
- Announcements go through `announce()` in `lib/announce.ts` with politeness from `ANNOUNCE_POLITENESS`; C45 defines the announcer.

---

## Table of contents

1. Invoice creation (P01): C01–C08
2. Shared utilities: C09–C11
3. Checkout (P02): C12–C28
4. Wallet preview (P04): C29–C33
5. Receipt (P03): C34–C35
6. Account (P05, P06, P08): C36–C40, C50
7. Admin (P09–P11): C41–C44, C49
8. Cross-cutting: C45–C48
9. Message rules
10. Status label rules
11. Contract index
12. Assumptions

---

## 1. Invoice creation (P01)

### C01 — Currency choice

| Field | Definition |
| --- | --- |
| Name | Currency choice |
| Purpose | Pick the fiat currency the invoice is priced in (F1 step 2) |
| Inputs | Currencies from `GET /api/fx` `rates[].currency` (`NGN`, `USD`, `EUR`, `GBP`); default `DEFAULT_FIAT_CURRENCY` |
| States | default · selected · disabled while the invoice is being created |
| Accessibility | Has a visible label; the selected currency is part of the amount field's accessible description so the amount is never read without its unit |
| Keyboard support | Native select or APG radio group: arrows move and select, Tab leaves the group |
| ARIA | Native `<select>` or `role="radiogroup"` with `aria-labelledby`; no extra ARIA on native |
| Interaction patterns | Changing currency keeps the typed amount as typed, re-validates it against the new currency's limits and refreshes the equivalent (C06) |
| Validation rules | Value must be one of the currencies the backend returned; never a hardcoded list when `GET /api/fx` is available; falls back to `GET /api/invoices/limits` currencies when FX is down |
| Loading behavior | Usable with the default while FX loads |
| Error behavior | FX and limits both unavailable → the four `FiatCurrency` values from the generated contract enum, and server validation decides |
| Content rules | Currency code plus name ("NGN — Nigerian naira") |
| Do | Remember nothing across sessions; the default is the merchant's likely currency |
| Don't | Convert the typed amount when the currency changes |
| Dependencies | P01-S3; `GET /api/fx`; `GET /api/invoices/limits`; `DEFAULT_FIAT_CURRENCY` |

### C02 — Amount entry

| Field | Definition |
| --- | --- |
| Name | Amount entry |
| Purpose | Enter the invoice amount in the chosen currency |
| Inputs | Decimal text; limits `minMinor` / `maxMinor` for the currency; 2 fiat decimals (`V-BR2`) |
| States | empty · valid · invalid (below min, above max, malformed) · disabled while creating |
| Accessibility | Label names the currency; the allowed range is in the accessible description; errors are linked with `aria-describedby` and announced when the field is left or submitted, not on every keystroke |
| Keyboard support | Text input; Enter submits the form |
| ARIA | `inputmode="decimal"`, `aria-invalid` when invalid, `aria-describedby` → range and error |
| Interaction patterns | Accepts the locale's grouping and one decimal separator; converts to minor units with `lib/money.ts` on submit; never rounds silently: a third decimal is an error |
| Validation rules | Client: within live limits (E-F1, E-F2). Server: `422` `fields[]` for `fiatMinor` maps to `FIELD_ERROR_COPY` |
| Loading behavior | Range says it is loading until FX or limits arrive; validation then runs on the current value |
| Error behavior | Input kept; message names the limit in the currency ("at least ₦100.00") |
| Content rules | Limits formatted from minor units with the currency symbol |
| Do | Validate on blur and on submit |
| Don't | Use `type="number"` (it drops grouping and allows exponent input); hardcode limits |
| Dependencies | P01-S3, P01-S4; `GET /api/fx`; `GET /api/invoices/limits`; `lib/money.ts`; `FIELD_ERROR_COPY` |

### C03 — Wallet address entry

| Field | Definition |
| --- | --- |
| Name | Wallet address entry (with paste) |
| Purpose | Enter the Solana wallet that receives USDC (P01) or the wallet to preview (P04, via C29) |
| Inputs | Base58 text; a paste action |
| States | empty · valid · invalid · disabled |
| Accessibility | Label says which wallet ("Wallet that receives the USDC"); the paste action has its own accessible name; errors linked with `aria-describedby` |
| Keyboard support | Text input; the paste action is a button reachable by Tab; Ctrl/Cmd+V works in the field regardless |
| ARIA | `autocomplete="off"`, `spellcheck="false"`, `autocapitalize="none"`, `aria-invalid` |
| Interaction patterns | Paste reads the clipboard only on activation (permission prompt is expected); whitespace is trimmed; the full address stays reviewable (not shortened while editing) |
| Validation rules | Client base58 check (`lib/pay/address.ts`); server `INVALID_ADDRESS` (E-F3) |
| Loading behavior | None |
| Error behavior | Clipboard refused → "Paste with your keyboard" hint; invalid → `FIELD_ERROR_COPY.INVALID_ADDRESS` |
| Content rules | Never call it a "public key" or "ATA" |
| Do | Accept the address exactly; validate on blur |
| Don't | Auto-correct characters; fetch anything to validate it |
| Dependencies | P01-S3; `lib/pay/address.ts`; `FIELD_ERROR_COPY` |

### C04 — Note entry

| Field | Definition |
| --- | --- |
| Name | Note entry |
| Purpose | Optional message for the buyer |
| Inputs | Text, at most `INVOICE_NOTE_MAX_LENGTH` (140, `V-BR4`) |
| States | empty · filled · at limit · over limit (blocked) |
| Accessibility | Marked optional in the label; remaining characters announced politely only when 20 or fewer remain |
| Keyboard support | Textarea; Enter inserts a newline only if the backend accepts newlines, otherwise single-line input where Enter submits |
| ARIA | `aria-describedby` → remaining count |
| Interaction patterns | Counts Unicode code points, matching the backend's length check |
| Validation rules | ≤ 140; server `VALIDATION` field error on `note` |
| Loading behavior | None |
| Error behavior | Over limit → input is not truncated silently; the message says how many to remove |
| Content rules | Hint: what the buyer will see it as ("Shown to your customer") |
| Do | Trim trailing whitespace on submit |
| Don't | Hard-stop typing at 140 (pasted text would be cut without telling) |
| Dependencies | P01-S3 |

### C05 — Network choice

| Field | Definition |
| --- | --- |
| Name | Network choice |
| Purpose | Pick devnet (test money) or mainnet (real money) for the invoice |
| Inputs | `GET /api/health` → `liveEnabled`; `NETWORK_LABELS` |
| States | devnet selected · mainnet selected · mainnet unavailable (with reason) · health unknown (treated as unavailable) |
| Accessibility | An unavailable option stays perceivable with its reason in the accessible description, rather than vanishing |
| Keyboard support | APG radio group |
| ARIA | `role="radiogroup"`; unavailable option `aria-disabled="true"` plus `aria-describedby` → reason |
| Interaction patterns | Defaults to devnet; mainnet is never preselected; choosing mainnet states that real money moves |
| Validation rules | Server `NETWORK_DISABLED` (E-F4) wins over the client's view of health |
| Loading behavior | Devnet usable while health loads |
| Error behavior | Server rejects mainnet → selection returns to devnet, message `FIELD_ERROR_COPY.NETWORK_DISABLED` |
| Content rules | "Devnet · test money", "Mainnet" |
| Do | State the consequence of each choice |
| Don't | Hide mainnet entirely when closed (judges must see it exists) |
| Dependencies | P01-S2, P01-S3; `GET /api/health`; `NETWORK_LABELS`; `FIELD_ERROR_COPY` |

### C06 — Live rate indication

| Field | Definition |
| --- | --- |
| Name | Live rate indication |
| Purpose | Show the USDC equivalent of the typed amount and when the rate was quoted |
| Inputs | `fxRateScaled`, `scale`, `quotedAt`, `source` from `GET /api/fx`; the typed amount |
| States | waiting for amount · indicative value · stale (refetching) · unavailable |
| Accessibility | Output region with `aria-live="polite"`, updated at most once per settled input (debounced), never per keystroke |
| Keyboard support | Not focusable (output); the retry action in the unavailable state is a button |
| ARIA | `<output>` linked to the amount with `for` |
| Interaction patterns | Labelled as an estimate; the server's `usdcTargetMinor` on the created invoice is the authoritative figure (`V-BR1`) |
| Validation rules | None |
| Loading behavior | States it is loading; no zero or placeholder number |
| Error behavior | `503` / `429` → no number, "We couldn't get a live rate", retry; E-RATE_LIMITED counts down via C27 |
| Content rules | Carries attribution (C48 rules, X-S1) |
| Do | Recompute display only from the API rate with integer maths in `lib/money.ts` |
| Don't | Show a cached or constant rate when live is unavailable (`V-BR19`) |
| Dependencies | P01-S4, X-S1; `GET /api/fx`; `lib/money.ts`; `COINGECKO_ATTRIBUTION` |

### C07 — Create invoice

| Field | Definition |
| --- | --- |
| Name | Create invoice (form submit) |
| Purpose | Submit the invoice (F1 step 7) |
| Inputs | C01–C05 values; an `Idempotency-Key` from `crypto.randomUUID()` per attempt |
| States | idle · submitting · succeeded · failed (field errors) · failed (service) |
| Accessibility | On field errors, focus moves to the first invalid field and an error summary is announced assertively; on success, focus moves to the created-invoice confirmation |
| Keyboard support | Enter in any single-line field submits; the submit control is a native button |
| ARIA | `aria-busy="true"` on the form while submitting; the submit control stays focusable and announces "Creating" rather than becoming disabled and losing focus |
| Interaction patterns | Repeat activation while submitting is ignored; a retry after failure reuses the same key so the server returns the original invoice (`V-BR10`) |
| Validation rules | Client schema composes the generated `CreateInvoiceDto` schema with live limits; server `422 fields[]` mapped per field |
| Loading behavior | "Creating your invoice" |
| Error behavior | Field errors per C02–C05; `503` / `429` per Message rules; offline → held with C46 |
| Content rules | Success states amount, currency, network and that the link is ready |
| Do | Keep every value after any failure |
| Don't | Generate a new idempotency key on retry |
| Dependencies | P01-S3, P01-S5; `POST /api/invoices`; `FIELD_ERROR_COPY`; `PAY_ERROR_COPY` |

### C08 — Share target

| Field | Definition |
| --- | --- |
| Name | Share target (checkout link, Solana Pay request, Blink) |
| Purpose | Give the merchant each way to send the bill (F2) |
| Inputs | `checkoutPath`, `solanaPayUrl`, `blinkUrl`, `actionUrl` from `GET /api/pay/{id}/links` |
| States | available · loading (QR and Blink) · unavailable (links request failed; checkout link still available) |
| Accessibility | The scannable Solana Pay request has a text alternative that states what scanning does and offers the same URL as a copyable link (C09), so it is usable without a camera |
| Keyboard support | Each target's copy and open actions are buttons or links in Tab order |
| ARIA | QR image `role="img"` with `aria-label` ("Solana Pay request for ₦25,000"); links are native |
| Interaction patterns | Native share (`navigator.share`) is offered where supported, with copy as the fallback |
| Validation rules | None |
| Loading behavior | The checkout link is usable immediately from `checkoutPath` |
| Error behavior | `404` / `422` on links → retry; checkout link unaffected |
| Content rules | Says what each target is for in plain words ("Your customer scans this in their wallet") |
| Do | Build absolute URLs from `SITE_URL` + `checkoutPath` |
| Don't | Promise the Blink unfurls on X (`V-C7`) |
| Dependencies | P01-S5, P02-S9; `GET /api/pay/{id}/links`; `qrcode.react`; C09 |

---

## 2. Shared utilities

### C09 — Copy to clipboard

| Field | Definition |
| --- | --- |
| Name | Copy to clipboard |
| Purpose | Copy an address, link or signature in full |
| Inputs | The full text; an accessible name naming what is copied |
| States | idle · copied (for `COPY_FEEDBACK_MS`) · failed |
| Accessibility | Result announced politely ("Address copied", "Link copied") |
| Keyboard support | Button; Enter and Space |
| ARIA | Native button; accessible name includes the object ("Copy wallet address") |
| Interaction patterns | Uses the async Clipboard API; the copied state reverts after 2 s |
| Validation rules | None |
| Loading behavior | None |
| Error behavior | Permission refused → `COPY_FAILED` (or `RECEIPT_COPY.copyFailed` on P03) |
| Content rules | `COPY_ADDRESS_LABEL`, `ADDRESS_COPIED`, `RECEIPT_COPY.copyLink`, `RECEIPT_COPY.linkCopied` |
| Do | Always copy the full value even when the visible value is shortened (`ADDRESS_VISIBLE_CHARS`) |
| Don't | Rely on the state change alone without announcing it |
| Dependencies | P01-S5, P02-S1, P02-S9, P03-S4; `COPY_FEEDBACK_MS`, `COPY_FAILED`, `ADDRESS_COPIED`, `COPY_ADDRESS_LABEL` |

### C10 — External link

| Field | Definition |
| --- | --- |
| Name | External link |
| Purpose | Open Solscan, faucets, wallet downloads and CoinGecko in a new tab |
| Inputs | URL (`lib/explorer.ts`, `DEVNET_FAUCETS`, `WALLET_COPY`, `COINGECKO_API_URL`) |
| States | default · visited |
| Accessibility | New-tab behaviour stated in the accessible name (`NEW_TAB_HINT`) |
| Keyboard support | Native link |
| ARIA | None beyond native |
| Interaction patterns | `target="_blank"` with `rel="noopener noreferrer"` |
| Validation rules | Only allow-listed hosts are built (explorer, faucets, wallet sites, CoinGecko, GeckoTerminal) |
| Loading behavior | None |
| Error behavior | None |
| Content rules | Names the destination ("View on Solscan") |
| Do | Pass the invoice's network to explorer URLs (`explorerTxUrl`, `explorerAccountUrl`) |
| Don't | Use a bare URL as link text |
| Dependencies | P02-S8, P02-S10, P03-S3, X-S1; `explorerTxUrl`; `DEVNET_FAUCETS`; `NEW_TAB_HINT` |

### C11 — Error recovery action

| Field | Definition |
| --- | --- |
| Name | Error recovery action |
| Purpose | Offer the one next step for an error (Phase 2 §4) |
| Inputs | `PayErrorCode` → `PAY_ERROR_ACTION` → `ACTION_LABEL`; `retryAfter` for `RATE_LIMITED` |
| States | offered · running (the action's own loading) · waiting (for `wait`, until `retryAfter` elapses) · hidden (`none`) |
| Accessibility | The message is announced (politeness per Message rules); focus moves to the action when the failing control lost focus |
| Keyboard support | Button |
| ARIA | The message container is `role="alert"` for assertive errors, `role="status"` for polite ones |
| Interaction patterns | `requote` → C19; `replan` → C17; `pickAnotherToken` → returns to C14 with the failed token marked; `payOwnFee` → C16 off and requote; `retry` → repeat the failed request; `wait` → C27 then retry; `fixFields` → focus the first invalid field; `none` → no action, a route home or to the receipt |
| Validation rules | Exactly one action per error |
| Loading behavior | Per the action |
| Error behavior | The action failing again shows the new error, not a stack of both |
| Content rules | `ACTION_LABEL`; message from Message rules |
| Do | Say whether money moved |
| Don't | Offer "Try again" for an error whose action is not `retry` |
| Dependencies | P01-S3, P02-S4, P02-S6–P02-S8, P04-S2; `PAY_ERROR_ACTION`; `ACTION_LABEL`; `PAY_ERROR_COPY` |

---

## 3. Checkout (P02)

### C12 — Wallet chooser

| Field | Definition |
| --- | --- |
| Name | Wallet chooser |
| Purpose | Pick which installed wallet to connect (S1) |
| Inputs | Wallets detected by the adapter, ordered by `PREFERRED_WALLETS` (`byPreference`); device type (`COARSE_POINTER_QUERY`) |
| States | `WALLET_VIEW.choose` (wallets listed) · `WALLET_VIEW.none` (no wallet: desktop get-a-wallet, mobile open-in-wallet) · connecting (`WALLET_COPY.connecting`) · failed |
| Accessibility | Opens as an APG dialog: focus moves in, is trapped, Escape closes, focus returns to the trigger |
| Keyboard support | Tab/Shift+Tab within; Enter/Space selects a wallet; Escape closes |
| ARIA | `role="dialog"`, `aria-modal="true"`, `aria-labelledby` → `WALLET_COPY.title`; close control named `CLOSE_LABEL` |
| Interaction patterns | Selecting a wallet starts the connection; on mobile without a wallet browser, the browse deep link (`browseUrl`) reopens this bill inside the wallet app |
| Validation rules | None |
| Loading behavior | "Approve in {wallet}" while the wallet asks |
| Error behavior | Rejected or failed → `WALLET_COPY.retry`; wallet error kind from `lib/wallet/errors.ts` |
| Content rules | `WALLET_COPY` |
| Do | Show only wallets that can sign transactions |
| Don't | Auto-pick a wallet when several are installed |
| Dependencies | P02-S3; `useWalletConnect`; `WALLET_COPY`, `WALLET_VIEW`, `PREFERRED_WALLETS`; `lib/wallet/links.ts` |

### C13 — Wallet account control

| Field | Definition |
| --- | --- |
| Name | Wallet account control (connect trigger / connected account / disconnect) |
| Purpose | Start connecting, show which wallet is connected, switch or disconnect |
| Inputs | `WALLET_TRIGGER` state; connected address |
| States | `idle` (Connect wallet) · `restoring` (Reconnecting…) · `connected` (address shortened, copy, disconnect) |
| Accessibility | Accessible name always includes the state ("Connected: 7xKX…9fGh") |
| Keyboard support | Button; when connected, an APG menu button for copy address, change wallet, disconnect |
| ARIA | `aria-haspopup="menu"`, `aria-expanded` when connected |
| Interaction patterns | Disconnect clears scan, quote and plan state for this bill (they belong to that wallet, `V-BR6`) |
| Validation rules | None |
| Loading behavior | `restoring` never blocks reading the bill |
| Error behavior | Silent restore failure returns to `idle` without an error message |
| Content rules | `WALLET_COPY.trigger`, `WALLET_COPY.reconnecting` |
| Do | Announce connection and disconnection politely |
| Don't | Disconnect mid-payment without warning: while approving, sending or confirming, disconnect is withheld |
| Dependencies | P02-S3; `useWalletConnect`; `WALLET_TRIGGER`; C09 |

### C14 — Token option choice

| Field | Definition |
| --- | --- |
| Name | Token option choice |
| Purpose | Choose the token to pay with (F3 step 4) |
| Inputs | `options[]` (`TokenOptionDto`), `excluded[]`, `suggestedIndex`, `remainingUsdcMinor` from `POST /api/pay/{id}/scan`; `?mint=` preselection (`TOKEN_PARAM`) |
| States | per option: unselected · selected · suggested · covers · not enough on its own · needs fee cover (`feeCovered`) · `SAFE` / `CAUTION` / `RISKY` / `UNKNOWN`; list: loading · populated · empty · failed |
| Accessibility | APG radio group (single choice) with a group label `PICKER_COPY.title` (`PICKER_TITLE_ID`); each option's accessible name includes symbol, value, safety label and whether it covers the bill; excluded tokens are a separate, non-selectable list with their reasons |
| Keyboard support | Arrows move and select within the group; Tab leaves; the safety detail (C15) of the focused option opens with its own button |
| ARIA | `role="radiogroup"` / `role="radio"` with `aria-checked`; option ids `PICKER_ROW_ID_PREFIX + mint`; result count announced (`PICKER_COPY.found`) |
| Interaction patterns | The server order is the order (`V-BR1`); the suggested option is preselected; choosing a `RISKY` option opens C16 before any quote; choosing any other option requests a quote (C18) |
| Validation rules | Only `options` are choosable; an unknown `?mint=` is ignored |
| Loading behavior | `PICKER_COPY.loading`; earlier results are not presented as current |
| Error behavior | Scan failure → `PICKER_COPY.error` + C11; empty → `PICKER_COPY.empty` / `emptyHint`, the dust plan offer (C17) when two or more holdings exist, faucets on devnet (C26) |
| Content rules | `PICKER_COPY`, `SAFETY_LABEL`; amounts in token symbol and fiat, never base units; `premiumBps` stated as "x% over market" (`PICKER_COPY.premium`) |
| Do | Carry attribution with the list (X-S1) |
| Don't | Re-sort, filter or re-rank options in the client |
| Dependencies | P02-S4; `POST /api/pay/{id}/scan`; `useScan`; `PICKER_COPY`, `SAFETY_LABEL`, `PICKER_ROW_ID_PREFIX`, `PICKER_TITLE_ID`, `TOKEN_PARAM` |

### C15 — Safety detail disclosure

| Field | Definition |
| --- | --- |
| Name | Safety detail disclosure |
| Purpose | Explain a token's safety level reason by reason (S2) |
| Inputs | `reasons[]` from the scan option, or `GET /api/tokens/{mint}/safety` (`level`, `reasons[].code/text/measured`, `rulesVersion`, `source`); `GET /api/tokens/{mint}/cost?intentId=&owner=` for `premiumBps` |
| States | collapsed · expanded · `SAFETY_STATE_LABEL.unchecked` · `checking` · `failed` · loaded |
| Accessibility | APG disclosure; expanded content follows the trigger in reading order |
| Keyboard support | Enter/Space toggles |
| ARIA | `aria-expanded`, `aria-controls` |
| Interaction patterns | Fetches on first expand when the reasons are not already in the scan; failure is local to this token |
| Validation rules | None |
| Loading behavior | `SAFETY_STATE_LABEL.checking` |
| Error behavior | `SAFETY_STATE_LABEL.failed` with a retry (C32); `422` invalid mint, `429` with C27 |
| Content rules | Each reason's server `text` plus its `measured` value; `UNKNOWN` says it couldn't be checked, never implies safe; attribution (X-S1) |
| Do | Show every reason the server sent |
| Don't | Derive a level from the reasons in the client |
| Dependencies | P02-S5, P04-S3; `GET /api/tokens/{mint}/safety`; `GET /api/tokens/{mint}/cost`; `useTokenSafety`; `SAFETY_STATE_LABEL` |

### C16 — Risky token confirmation

| Field | Definition |
| --- | --- |
| Name | Risky token confirmation |
| Purpose | Require an explicit acknowledgement before quoting a `RISKY` token (F3 decision) |
| Inputs | The chosen option and its reasons |
| States | open · acknowledged (confirm enabled) · confirmed · cancelled |
| Accessibility | APG alert dialog; initial focus on the safe choice (`RISKY_CONFIRM_COPY.cancel`) |
| Keyboard support | Tab within; Escape cancels; Enter activates the focused button |
| ARIA | `role="alertdialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby` → body; acknowledgement is a native checkbox |
| Interaction patterns | Confirm stays unavailable until acknowledged; cancel returns to C14 with the previous selection |
| Validation rules | Acknowledgement required |
| Loading behavior | None (the quote starts after confirm) |
| Error behavior | None |
| Content rules | `RISKY_CONFIRM_COPY` |
| Do | Return focus to the option on cancel |
| Don't | Remember the acknowledgement across tokens or reloads |
| Dependencies | P02-S4, P02-S5; `RISKY_CONFIRM_COPY` |

### C17 — Dust plan request and acceptance

| Field | Definition |
| --- | --- |
| Name | Dust plan (request, review, accept) |
| Purpose | Combine up to 3 tokens (2 on devnet) to cover the bill (F4) |
| Inputs | `POST /api/pay/{id}/plan` (`owner`, `sponsored?`) → `legs[]`, `payable`, `shortUsdcMinor`, `dropped[]`, `skipped[]`; `?mint=plan` (`PLAN_CHOICE`) |
| States | not requested · planning · payable (legs listed) · not payable (short) · throttled · failed |
| Accessibility | The plan result is announced politely ("3 tokens cover the bill" / "Short by ₦1,200.00"); legs are a list with their order stated in text |
| Keyboard support | Request and accept are buttons; switching back to single-token choice is a button |
| ARIA | Result container `role="status"`; `aria-busy` while planning |
| Interaction patterns | Accept is offered only when `payable` is true; accept requests batch quotes (`POST /api/pay/{id}/quotes/batch`) and moves to C18 for the shared hold; `dropped` and `skipped` are explained, never actionable |
| Validation rules | Plan throttle `PLAN_THROTTLE_LIMIT` = 4/min → `RATE_LIMITED` with `retryAfter` |
| Loading behavior | `PAY_COPY.planning` / `PICKER_COPY.planChecking` |
| Error behavior | Per Message rules; not payable → `PICKER_COPY.planShort` with the amount, plus `emptyHint` |
| Content rules | `PICKER_COPY.plan`, `planBody`, `skipped`, `skippedBody`; `PAY_COPY.notPayable`, `shortBy`; `PLAN_SPONSORED_SOL_TEXT` (server-provided failure text) when fee cover excludes SOL |
| Do | Show each leg's token, amount spent and USDC it settles as |
| Don't | Let the buyer edit, add or reorder legs |
| Dependencies | P02-S6; `POST /api/pay/{id}/plan`; `POST /api/pay/{id}/quotes/batch`; `usePlan`, `useQuoteBatch`; `PLAN_CHOICE` |

### C18 — Fee cover toggle

| Field | Definition |
| --- | --- |
| Name | Fee cover toggle |
| Purpose | Let AnyPay pay the network fee, repaid in USDC inside the payment (J7) |
| Inputs | `feeCovered` on the chosen option; `sponsored` / `reimbursementUsdcMinor` on the quote; plan `sponsored` |
| States | on · off · forced on (option payable only with cover) · unavailable (`SPONSOR_UNAVAILABLE`) |
| Accessibility | APG switch with a label stating the trade ("AnyPay covers the network fee; you repay it in USDC") |
| Keyboard support | Space toggles |
| ARIA | `role="switch"`, `aria-checked`; forced-on state `aria-disabled` with the reason in `aria-describedby` |
| Interaction patterns | Toggling invalidates the current quote or plan and requests a new one |
| Validation rules | Devnet plans with cover use USDC only (`V-BR14`) |
| Loading behavior | Inherits the requote's loading |
| Error behavior | `SPONSOR_UNAVAILABLE` → turns off and offers `payOwnFee` (C11) |
| Content rules | `PAY_COPY.feeCovered`, `PAY_COPY.feeRepaid` |
| Do | Show the reimbursement as its own amount |
| Don't | Imply the fee is free |
| Dependencies | P02-S6, P02-S7; `POST /api/pay/{id}/quotes`; `POST /api/pay/{id}/plan`; `PAY_COPY` |

### C19 — Price hold (quote and countdown)

| Field | Definition |
| --- | --- |
| Name | Price hold |
| Purpose | Lock the price and show how long it holds (F3 steps 5–6) |
| Inputs | `QuoteResponseDto` (`inBaseUnits`, `outUsdcMinor`, `expiresAt`, `sponsored`, `reimbursementUsdcMinor`, `createsAccounts`, `rentLamports`); server time (`serverNow`) |
| States | quoting · held (> `COUNTDOWN_WARN_SECONDS`) · running out (≤ 15 s) · expired · requoting |
| Accessibility | The remaining time is a timer that is **not** live every second; it announces at `COUNTDOWN_ANNOUNCE_SECONDS` (30 s, 10 s) and on expiry, politely; the full figure is available on focus. Meets 2.2.1 Timing Adjustable because a new price is always one action away |
| Keyboard support | Requote is a button available in every state after `quoting` |
| ARIA | `role="timer"` with `aria-live="off"`; separate `role="status"` for the threshold announcements |
| Interaction patterns | Ticks every `COUNTDOWN_TICK_MS` against the server clock; at expiry, approve (C20) becomes unavailable and requote is offered; requote replaces the quote entirely |
| Validation rules | A held quote belongs to the connected wallet only (`V-BR6`) |
| Loading behavior | `PAY_COPY.quoting` |
| Error behavior | Quote request errors per Message rules; `410 QUOTE_EXPIRED` on submit → expired state + `requote` |
| Content rules | `PAY_COPY.youPay`, `merchantGets`, `feeCovered`, `feeRepaid`, `accountRent` (only when `createsAccounts`), `priceHeldFor`, `expired`; `secondsText`; attribution (X-S1) |
| Do | State every amount before the signature (principle 3) |
| Don't | Use the local clock alone; auto-requote without the buyer asking |
| Dependencies | P02-S7; `POST /api/pay/{id}/quotes`; `useQuote`, `useCountdown`; `serverNow`; `COUNTDOWN_WARN_SECONDS`, `COUNTDOWN_ANNOUNCE_SECONDS`, `COUNTDOWN_TICK_MS`, `QUOTE_LOCK_SECONDS` |

### C20 — Approve and pay

| Field | Definition |
| --- | --- |
| Name | Approve and pay |
| Purpose | Sign the held quote(s) in the wallet and submit (F3 steps 7–8; F4 step 5) |
| Inputs | Held quote(s); wallet `signTransaction` / `signAllTransactions` |
| States | ready · approving (`PAY_COPY.paying`) · submitting (`submitting`) · confirming (`confirming`) · failed |
| Accessibility | Accessible name includes amount and token ("Pay ₦25,000 with BONK"); each phase change announced politely; failures assertively |
| Keyboard support | Button; Enter/Space |
| ARIA | `aria-busy` on the flow region while approving or submitting |
| Interaction patterns | Single token: sign, then `POST /api/pay/{id}/payments`. Dust plan: the wallet is asked once for all legs (`PAY_COPY.oneApproval`), then legs are submitted in turn (C21). A second activation while in flight is ignored; a resubmit of the same quote returns the original payment (`V-BR10`) |
| Validation rules | Unavailable once the hold has expired; with fee cover, the signed fee payer must be unchanged (E-W3) |
| Loading behavior | Phase labels above; the hold countdown continues during approval |
| Error behavior | E-W1 `SIGNING_FAILED` (quote stays usable); E-W2; E-W3; server errors per Message rules |
| Content rules | `PAY_COPY.pay`, `paySeveral`, `tokens`, `paying`, `submitting`, `confirming` |
| Do | Say "Nothing was charged" whenever failure happens before landing |
| Don't | Mark anything paid from the wallet's response |
| Dependencies | P02-S8; `POST /api/pay/{id}/payments`; `usePayFlow`, `useSubmit`, `usePayBatch`; `lib/pay/signing.ts`; `SIGNING_FAILED`, `FEE_PAYER_CHANGED`, `SIGNER_UNAVAILABLE` |

### C21 — Leg progress

| Field | Definition |
| --- | --- |
| Name | Leg progress |
| Purpose | Show each dust leg's state as legs are sent in turn |
| Inputs | Batch state (`batchReducer`), `LEG_STATUS` per leg, signatures |
| States | per leg: `waiting` · `submitting` · `submitted` · `landed` · `failed` (`LEG_COPY`) |
| Accessibility | An ordered list; each state change announced politely ("Leg 2 of 3 landed"); a failure assertively |
| Keyboard support | Explorer links (C10) per landed leg |
| ARIA | List with `aria-label` `PAY_COPY.progressLabel`; state text inside each item |
| Interaction patterns | The next leg waits for the previous to land; if a leg doesn't land within `LANDING_TIMEOUT_MS`, later legs are held (E-W4) |
| Validation rules | None |
| Loading behavior | Per leg |
| Error behavior | E-W4 `LANDING_TIMED_OUT`, E-W5 `LANDING_FAILED` → C22 |
| Content rules | `LEG_COPY`, `PAY_COPY.viewOnExplorer` |
| Do | State how many legs have landed out of the total |
| Don't | Send a later leg blind |
| Dependencies | P02-S8; `usePayBatch`; `LEG_STATUS`, `LEG_COPY`, `LANDING_TIMEOUT_MS`, `LANDING_TIMED_OUT`, `LANDING_FAILED` |

### C22 — Pay the rest

| Field | Definition |
| --- | --- |
| Name | Pay the rest |
| Purpose | Continue paying a `PARTIAL` invoice |
| Inputs | `remainingUsdcMinor` from `GET /api/pay/{id}/status` |
| States | offered · rescanning |
| Accessibility | Name includes the remaining amount |
| Keyboard support | Button |
| ARIA | Native |
| Interaction patterns | Clears the previous quote/plan and restarts from scan (C14) against the remainder |
| Validation rules | Offered only while status is `PARTIAL` |
| Loading behavior | Inherits the scan's loading |
| Error behavior | Status moves to non-payable meanwhile → that status's state replaces the offer |
| Content rules | `PAY_COPY.partial`, `remaining`, `payRest` |
| Do | Say part of the bill is already paid |
| Don't | Offer it for `UNMATCHED` |
| Dependencies | P02-S2, P02-S8; `GET /api/pay/{id}/status`; `PAY_COPY` |

### C23 — Payment status watcher

| Field | Definition |
| --- | --- |
| Name | Payment status watcher |
| Purpose | Follow verification until a terminal status (F3 step 9) and let the merchant watch |
| Inputs | `GET /api/pay/{id}/status` every `STATUS_POLL_MS` (2 s) while a payment is in flight or the page is watched |
| States | idle (no payment in flight) · polling · terminal (`PAID`, `UNMATCHED`, `EXPIRED`, `CANCELLED`) · `PARTIAL` · timed out |
| Accessibility | Status changes announced politely; `PAID` announced and then navigates to P03 with `PAY_COPY.paid` |
| Keyboard support | When timed out, a "keep waiting" button resumes polling |
| ARIA | `role="status"` |
| Interaction patterns | Stops on a terminal status, when the tab is hidden (resumes on visible), and after `LANDING_TIMEOUT_MS` without a terminal status |
| Validation rules | Status is never inferred from the wallet (`V-BR1`) |
| Loading behavior | `PAY_COPY.confirming` |
| Error behavior | A failed poll is retried at the next interval silently; three failures in a row state the network is busy |
| Content rules | `INVOICE_STATUS_MARKS`; `BILL_COPY.received`, `remaining` |
| Do | Show received of target while `PARTIAL` |
| Don't | Poll faster than 2 s or after a terminal status |
| Dependencies | P02-S2; `GET /api/pay/{id}/status`; `usePaymentStatus`; `STATUS_POLL_MS`, `LANDING_TIMEOUT_MS`, `isTerminalInvoice` |

### C24 — Blink action

| Field | Definition |
| --- | --- |
| Name | Blink action |
| Purpose | Demonstrate paying the bill through its Solana Action on AnyPay's own checkout (F2, `V-C7`) |
| Inputs | `actionUrl` from `GET /api/pay/{id}/links`; `GET /api/actions/pay/{id}` (title, label, actions); `POST /api/actions/pay/{id}?mint=` |
| States | loading · ready · posting · sent (`ACTION_SENT_MESSAGE` from the server) · failed · unavailable (mainnet with live off → `ACTION_LIVE_DISABLED_MESSAGE`) |
| Accessibility | Each action is a button with the server's label; the custom-mint parameter is a labelled text input |
| Keyboard support | Buttons and input in Tab order; Enter submits the parameter form |
| ARIA | Result `role="status"` |
| Interaction patterns | Posting needs a connected wallet (C13); the returned transaction is signed through C20's signing path; verification follows C23 |
| Validation rules | Mint parameter: base58 (`lib/pay/address.ts`) |
| Loading behavior | Per state |
| Error behavior | `409` / `422` / `429` / `503` per Message rules |
| Content rules | Server-provided labels (`ACTION_PAY_LABEL`, `ACTION_OTHER_TOKEN_LABEL` live in the backend) |
| Do | Say this is the same payment a post or chat would offer |
| Don't | Depend on dial.to or a third-party renderer |
| Dependencies | P02-S9; `GET /api/pay/{id}/links`; `GET`/`POST /api/actions/pay/{id}` |

### C25 — Open in wallet app

| Field | Definition |
| --- | --- |
| Name | Open in wallet app |
| Purpose | On a phone browser without a wallet, reopen this bill inside Phantom or Solflare (S1) |
| Inputs | Current URL; `WALLET_LINKS[].browse`; `browseUrl` |
| States | offered (coarse pointer, no wallet detected) · not offered |
| Accessibility | Link named per wallet ("Open in Phantom") |
| Keyboard support | Native link |
| ARIA | None |
| Interaction patterns | Keeps `?mint=` so the buyer's choice survives the hand-off |
| Validation rules | Only the two preferred wallets |
| Loading behavior | None |
| Error behavior | Wallet app not installed → the download link (`WALLET_LINKS[].download`) is offered beside it |
| Content rules | `WALLET_COPY.noneMobile`, `WALLET_COPY.get` |
| Do | Offer download for desktop instead (`WALLET_COPY.noneDesktop`) |
| Don't | Offer it on desktop |
| Dependencies | P02-S3; `lib/wallet/links.ts`; `WALLET_COPY` |

### C26 — Test money links

| Field | Definition |
| --- | --- |
| Name | Test money links |
| Purpose | Point a devnet buyer with nothing payable to faucets |
| Inputs | `DEVNET_FAUCETS`; invoice network; scan result |
| States | offered (devnet and nothing covers) · not offered |
| Accessibility | External links (C10) named per token |
| Keyboard support | Native links |
| ARIA | None |
| Interaction patterns | After returning, a rescan action re-reads the wallet |
| Validation rules | Never offered on mainnet |
| Loading behavior | None |
| Error behavior | None |
| Content rules | `DEVNET_FAUCETS[].label`; says it is free test money |
| Do | Mention USDC faucet needs "Solana Devnet" chosen |
| Don't | Suggest buying tokens |
| Dependencies | P02-S10; `DEVNET_FAUCETS`; C10 |

### C27 — Retry-after countdown

| Field | Definition |
| --- | --- |
| Name | Retry-after countdown |
| Purpose | Wait out a `RATE_LIMITED` response before retrying |
| Inputs | `retryAfter` seconds from `ApiErrorDto` or the `Retry-After` header (`RETRY_AFTER_HEADER`); `retryDeadline` |
| States | waiting (seconds left) · ready (retry available) |
| Accessibility | Announced once at start ("Try again in 20 seconds") and once when ready; not every second |
| Keyboard support | The retry button stays focusable; activation while waiting does nothing and restates the wait |
| ARIA | `aria-disabled="true"` while waiting (not `disabled`, so focus isn't lost) |
| Interaction patterns | Retries only on the user's action; never auto-retries a payment request |
| Validation rules | None |
| Loading behavior | None |
| Error behavior | A second `429` restarts the wait |
| Content rules | `PAY_COPY.retryIn`, `secondsText`; `PAY_ERROR_COPY.RATE_LIMITED` |
| Do | Apply to every endpoint, not only checkout |
| Don't | Retry in a loop (CoinGecko counts 429s, `TEAM_BRIEFING.md` §6) |
| Dependencies | C11; `retryDeadline`; `RETRY_AFTER_HEADER` |

### C28 — Preview from checkout

| Field | Definition |
| --- | --- |
| Name | Preview from checkout |
| Purpose | Reach the read-only mainnet preview job from P02 |
| Inputs | None, or the bill's currency and amount for the plan trial |
| States | collapsed · expanded (P04-S1–P04-S3 behaviour) |
| Accessibility | APG disclosure; expanded content is a labelled region stating "Read only: nothing is signed" |
| Keyboard support | Enter/Space toggles |
| ARIA | `aria-expanded`, `aria-controls` |
| Interaction patterns | Uses C29–C33 unchanged; never touches the connected wallet or the bill's state |
| Validation rules | Mainnet only |
| Loading behavior | Per C29 |
| Error behavior | Per C29 |
| Content rules | `PREVIEW_COPY.title`, `body`, `readOnly` |
| Do | Keep the checkout's flow state intact while open |
| Don't | Let a preview result be chosen as a payment option |
| Dependencies | P02 (P04-S1–P04-S3 reused); `PREVIEW_COPY` |

---

## 4. Wallet preview (P04)

### C29 — Preview address entry

| Field | Definition |
| --- | --- |
| Name | Preview address entry |
| Purpose | Choose the mainnet wallet to read (F5 step 1) |
| Inputs | Address text (C03 behaviour), `?address=` URL param |
| States | empty · invalid · scanning · scanned |
| Accessibility | Label `PREVIEW_COPY.label`; result count announced politely on completion |
| Keyboard support | Enter submits; paste action per C03 |
| ARIA | Form `aria-busy` while scanning |
| Interaction patterns | Submitting writes `?address=` (shareable, survives reload) and calls `POST /api/preview/scan` |
| Validation rules | Client base58 check before any request (`PREVIEW_COPY.invalid`); server `422` |
| Loading behavior | States which address is being read |
| Error behavior | `PREVIEW_COPY.error` + C11; `429` → C27 |
| Content rules | `PREVIEW_COPY.submit`, `paste` |
| Do | Trim whitespace |
| Don't | Ask the visitor to connect a wallet |
| Dependencies | P04-S1; `POST /api/preview/scan`; `usePreviewScan`; `PREVIEW_COPY` |

### C30 — Sample wallet

| Field | Definition |
| --- | --- |
| Name | Sample wallet |
| Purpose | One-action preview for judges (H3) |
| Inputs | `PREVIEW_SAMPLE_ADDRESS` |
| States | default · scanning |
| Accessibility | Button named `PREVIEW_COPY.sample` |
| Keyboard support | Button |
| ARIA | Native |
| Interaction patterns | Fills C29 with the sample and submits it; the field shows the address so it can be inspected |
| Validation rules | None |
| Loading behavior | Per C29 |
| Error behavior | Per C29 |
| Content rules | `PREVIEW_COPY.sample` |
| Do | Make the sample's address visible |
| Don't | Hide that it is a sample |
| Dependencies | P04-S1; `PREVIEW_SAMPLE_ADDRESS` |

### C31 — Holdings list

| Field | Definition |
| --- | --- |
| Name | Holdings list |
| Purpose | Present the wallet's priced tokens with value and safety |
| Inputs | `tokens[]`, `excluded[]`, `totalValueUsdMicro`, `scannedAt`, `source` |
| States | populated · empty (`PREVIEW_COPY.empty`) · some unpriced (`unpricedCount`) |
| Accessibility | A data table with a caption (`PREVIEW_COPY.caption`) and column headers (`PREVIEW_COPY.columns`); each safety cell has text, never only an icon |
| Keyboard support | Interactive cells (C15 disclosure, C32 retry) in Tab order; the table itself is not a grid widget |
| ARIA | Native `<table>`; `scope` on headers |
| Interaction patterns | Server order is the default (`V-BR1`); the user may re-sort by column (descending, ascending, then back to server order), with `aria-sort` on the sorted header (owner rows 84, 91). Unlike the P02 token list (C14), which is never re-sorted or filtered |
| Validation rules | None |
| Loading behavior | Per C29 |
| Error behavior | Per C29 |
| Content rules | Value in USD from `valueUsdMicro`; `PREVIEW_COPY.total`; attribution (X-S1) |
| Do | State when the data was read (`scannedAt`) |
| Don't | Imply the visitor can spend from it |
| Dependencies | P04-S2; `POST /api/preview/scan`; `PREVIEW_COPY` |

### C32 — Safety checks queue

| Field | Definition |
| --- | --- |
| Name | Safety checks queue (auto, check next 10, per-token retry) |
| Purpose | Check safety for many tokens without exhausting the rate limit |
| Inputs | Mints in server order; `PREVIEW_SAFETY_AUTO_COUNT` (10); `PREVIEW_SAFETY_CONCURRENCY` (2) |
| States | per token: `SAFETY_STATE_LABEL.unchecked` · `checking` · `failed` · level; queue: running · idle · more available |
| Accessibility | Progress announced politely on completion of each batch (`PREVIEW_COPY.checked`); per-token retry named with the token ("Retry BONK") |
| Keyboard support | "Check next 10" and per-token retry are buttons |
| ARIA | Batch progress `role="status"` |
| Interaction patterns | The 10 most valuable are checked automatically, two at a time; the next 10 on request; a failed token retries alone |
| Validation rules | Never more than 2 concurrent requests |
| Loading behavior | Per-token `checking` |
| Error behavior | `429` pauses the queue and shows C27 |
| Content rules | `PREVIEW_COPY.check`, `checkNext`, `retryCheck`; `SAFETY_STATE_LABEL` |
| Do | Keep already-checked results when the queue pauses |
| Don't | Check every token at once |
| Dependencies | P04-S3; `GET /api/tokens/{mint}/safety`; `usePreviewSafety`; `lib/pay/safety-queue.ts` |

### C33 — Plan trial

| Field | Definition |
| --- | --- |
| Name | Plan trial |
| Purpose | Show how the previewed wallet would pay a bill of a chosen amount (F5 step 4) |
| Inputs | Currency (C01 behaviour) and amount (C02 behaviour); `POST /api/preview/plan` (`address`, `fiatCurrency`, `fiatMinor`, `sponsored?`) |
| States | idle · planning · payable · short · throttled · failed |
| Accessibility | Result announced politely |
| Keyboard support | Enter submits |
| ARIA | Result `role="status"` |
| Interaction patterns | Reuses C17's result presentation, read-only (no accept) |
| Validation rules | Amount within live limits (C02) |
| Loading behavior | `PAY_COPY.planning` |
| Error behavior | Per Message rules; throttle 4/min → C27 |
| Content rules | `PICKER_COPY.planShort` when short; states nothing is signed |
| Do | Offer "Try paying a test bill" (to P01) after a result |
| Don't | Offer accept or sign |
| Dependencies | P04-S4; `POST /api/preview/plan`; `GET /api/fx` |

---

## 5. Receipt (P03)

### C34 — Receipt payments ledger

| Field | Definition |
| --- | --- |
| Name | Receipt payments ledger |
| Purpose | Let anyone check each payment independently |
| Inputs | `payments[]` from `GET /api/receipts/{id}` (mint, symbol, decimals, `inBaseUnits`, `usdcDeltaMinor`, `signature`, status) |
| States | per payment: every `PaymentStatus` (`LEG_STATUS_MARKS`); no signature (`RECEIPT_COPY.noSignature`); not settled (`notSettled`) |
| Accessibility | A data table with caption `RECEIPT_COPY.legsCaption` and headers (`paidWith`, `settledAs`, `transaction`) |
| Keyboard support | Explorer links (C10) and signature copy (C9) in Tab order |
| ARIA | Native table |
| Interaction patterns | Read-only |
| Validation rules | None |
| Loading behavior | Server-rendered |
| Error behavior | None in place (page-level P12/P13) |
| Content rules | `RECEIPT_COPY`, `LEG_STATUS_MARKS`; amounts in token symbol and USDC |
| Do | Show `DUPLICATE` and `SHORT` payments too |
| Don't | Hide failed payments |
| Dependencies | P03-S3; `GET /api/receipts/{id}`; `explorerTxUrl` |

### C35 — Print receipt

| Field | Definition |
| --- | --- |
| Name | Print receipt |
| Purpose | Keep a paper or PDF copy |
| Inputs | The rendered receipt |
| States | default |
| Accessibility | Button named `RECEIPT_COPY.print` |
| Keyboard support | Button; the browser's own print shortcut works equally |
| ARIA | Native |
| Interaction patterns | Calls `window.print()`; the print output includes amounts, statuses, signatures in full, verification time and attribution, and omits interactive controls |
| Validation rules | None |
| Loading behavior | None |
| Error behavior | None |
| Content rules | `RECEIPT_COPY.print` |
| Do | Print full signatures, not shortened ones |
| Don't | Generate a PDF server-side |
| Dependencies | P03-S4; `RECEIPT_COPY` |

---

## 6. Account (P05, P06, P08)

### C36 — Sign-in form

| Field | Definition |
| --- | --- |
| Name | Sign-in form |
| Purpose | Authenticate (S5) |
| Inputs | Email, password (`SIGN_IN_FIELDS`); `?next=` |
| States | idle · submitting · invalid credentials · throttled · failed |
| Accessibility | 3.3.8: password managers and paste work (`autocomplete` `username` / `current-password`); password visibility toggle available; errors announced assertively and linked to fields |
| Keyboard support | Enter submits |
| ARIA | `aria-invalid`, `aria-describedby`; form `aria-busy` |
| Interaction patterns | Posts to R1 (`POST /api/session`) through `lib/actions/sign-in.ts`; success → internal `next` (`safe-next`) or P07 |
| Validation rules | `lib/validations/auth.ts`; `EMAIL_REQUIRED`, `PASSWORD_REQUIRED` |
| Loading behavior | Submit says it's signing in; repeats ignored |
| Error behavior | `401` → `INVALID_CREDENTIALS` (never which field); `429` → C27 |
| Content rules | `SIGN_IN_TITLE`, `SIGN_IN_DESCRIPTION`, `SIGN_IN_LABEL` |
| Do | Keep the email after a failure; clear the password |
| Don't | Block paste into password fields |
| Dependencies | P05-S1; `POST /api/auth/login` via R1; `useLogin`; `SIGN_IN_FIELDS`, `INVALID_CREDENTIALS` |

### C37 — Registration form

| Field | Definition |
| --- | --- |
| Name | Registration form |
| Purpose | Create an account (S4) |
| Inputs | Full name, email, password, phone (optional) |
| States | idle · submitting · exists · invalid · created-but-not-signed-in |
| Accessibility | `autocomplete` `name`, `email`, `new-password`, `tel`; password rules stated before entry |
| Keyboard support | Enter submits |
| ARIA | As C36 |
| Interaction patterns | Posts to R2 (`POST /api/register`); success → P08 signed in |
| Validation rules | Password 8–72 (`V-BR21`); schema composes generated `RegisterDto` |
| Loading behavior | As C36 |
| Error behavior | `409` → account exists, link to P05 with the email kept; `SESSION_UNAVAILABLE` → link to P05 |
| Content rules | Plain words for the password rule |
| Do | Accept passwords up to 72 characters |
| Don't | Ask for the password twice (3.3.7 redundant entry; a visibility toggle replaces confirmation) |
| Dependencies | P06-S1; `POST /api/auth/register` via R2; `useRegister`; `SESSION_UNAVAILABLE` |

### C38 — Profile form

| Field | Definition |
| --- | --- |
| Name | Profile form |
| Purpose | Edit own name, email, phone, bio (S6) |
| Inputs | `GET /api/users/me`; `PROFILE_FIELDS` |
| States | pristine · dirty · saving · saved · failed |
| Accessibility | Saved announced politely; optional fields marked; unsaved changes warned on navigation (`beforeunload` and in-app navigation) |
| Keyboard support | Enter in single-line fields saves |
| ARIA | As C36 |
| Interaction patterns | Server Action `lib/actions/update-profile.ts` → `PATCH /api/users/{id}` with the signed-in user's own id only; save is available only when dirty |
| Validation rules | `lib/validations/profile.ts` |
| Loading behavior | Saving state on the form |
| Error behavior | `409` email taken (on the email field); `403` `OWN_PROFILE_ONLY`; session expired → `SIGNED_OUT_MESSAGE` and P05 with `next` |
| Content rules | `PROFILE_FIELDS`, `PROFILE_SECTION` |
| Do | Send only changed fields |
| Don't | Expose role or status here |
| Dependencies | P08-S1; `GET /api/users/me`; `PATCH /api/users/{id}`; `useUpdateProfile` |

### C39 — Password change form

| Field | Definition |
| --- | --- |
| Name | Password change form |
| Purpose | Change own password with the current password (S6) |
| Inputs | `PASSWORD_FIELDS` |
| States | idle · submitting · changed · unavailable (**No endpoint**) · failed |
| Accessibility | `autocomplete` `current-password` / `new-password`; errors linked |
| Keyboard support | Enter submits |
| ARIA | As C36 |
| Interaction patterns | `lib/actions/change-password.ts` → `POST /api/users/me/password` (**No endpoint**, Phase 1 A4); a `404` yields `PASSWORD_UNAVAILABLE` |
| Validation rules | `lib/validations/password.ts`; 8–72 |
| Loading behavior | Submitting |
| Error behavior | `PASSWORD_UNAVAILABLE` until the endpoint lands |
| Content rules | `SECURITY_SECTION` |
| Do | Keep the user signed in after a change |
| Don't | Fall back to `PATCH /api/users/{id}` without the current password |
| Dependencies | P08-S2; `useChangePassword`; `PASSWORD_UNAVAILABLE`, `PASSWORD_FIELDS` |

### C40 — Theme choice

| Field | Definition |
| --- | --- |
| Name | Theme choice |
| Purpose | Pick light, dark or device theme |
| Inputs | `THEMES`, `DEFAULT_THEME`, `THEME_STORAGE_KEY` |
| States | `light` · `dark` · `system` |
| Accessibility | APG radio group labelled by `APPEARANCE_SECTION` |
| Keyboard support | Arrows move and select within the group; Tab leaves it |
| ARIA | `role="radiogroup"`, `aria-checked` per option |
| Interaction patterns | Applies immediately, persists in local storage and syncs across tabs (`THEME_CHANGE_EVENT`) |
| Validation rules | Value in `THEMES` |
| Loading behavior | None; local only |
| Error behavior | Storage refused → applies for this visit only, says so |
| Content rules | `APPEARANCE_SECTION` |
| Do | Respect `system` by following `DARK_QUERY` live |
| Don't | Store the theme on the server |
| Dependencies | P08-S3; `lib/theme/constants.ts` |

### C50 — Sign out

| Field | Definition |
| --- | --- |
| Name | Sign out |
| Purpose | End the session |
| Inputs | Session |
| States | idle · signing out · signed out |
| Accessibility | Result announced on P05 (`SIGNED_OUT_MESSAGE`) |
| Keyboard support | Activates with Enter or Space |
| ARIA | Native button semantics |
| Interaction patterns | Calls `lib/actions/sign-out.ts` (R1 `DELETE`), then goes to P05 |
| Validation rules | None |
| Loading behavior | Busy; repeat activation ignored |
| Error behavior | Failure still clears the local cookie and says so (Phase 1 A7) |
| Content rules | `SIGN_OUT_LABEL` |
| Do | Clear cached account queries |
| Don't | Ask for confirmation; signing out is reversible |
| Dependencies | P08-S4; `useLogout`; `SIGN_OUT_LABEL` |

---

## 7. Admin (P09–P11)

### C41 — Users pagination

| Field | Definition |
| --- | --- |
| Name | Users pagination |
| Purpose | Move through users page by page |
| Inputs | `?offset=&limit=`; `DEFAULT_PAGE_SIZE` 20, `MAX_PAGE_SIZE` 100 (backend) |
| States | first page · middle · last (short page) · past end |
| Accessibility | A `nav` landmark labelled "Users pages"; the current range stated in text ("Users 21–40") |
| Keyboard support | Links in Tab order |
| ARIA | `aria-current="page"` not used (no page numbers); previous/next named |
| Interaction patterns | Links, not buttons (shareable URLs); next offered while a full page returned; past end → back to start |
| Validation rules | `limit` clamped to 100 |
| Loading behavior | Previous page kept until the next arrives |
| Error behavior | `403` → P12 |
| Content rules | No "page X of Y" (no total, Phase 3 IA-A3) |
| Do | Keep the offset when returning from P10 |
| Don't | Present a client filter as a server search (C41 has no search until the endpoint exists) |
| Dependencies | P09-S1, P09-S3; `GET /api/users` |

### C42 — Create user

| Field | Definition |
| --- | --- |
| Name | Create user |
| Purpose | Admin creates an account with a role |
| Inputs | `CreateUserDto`: full name, email, password, role, phone, bio |
| States | closed · open · submitting · created · failed |
| Accessibility | If presented as a dialog, APG dialog rules (focus in, trap, Escape, return); the role is a radio group |
| Keyboard support | Enter submits; Escape cancels |
| ARIA | As C36 |
| Interaction patterns | `lib/actions/create-user.ts` → `POST /api/users`; success revalidates P09 and announces |
| Validation rules | As C37 plus role in `UserRole` |
| Loading behavior | Submitting |
| Error behavior | `409` email exists; validation per field |
| Content rules | Role labels plain ("Admin", "User") |
| Do | Default role `USER` |
| Don't | Default to `ADMIN` |
| Dependencies | P09-S2; `POST /api/users`; `useCreateUser` |

### C43 — Role and status change

| Field | Definition |
| --- | --- |
| Name | Role and status change |
| Purpose | Admin changes a user's role or account status |
| Inputs | `UserRole`, `UserAccountStatus`; `PATCH /api/users/{id}` |
| States | current · changing · saved · failed |
| Accessibility | Each is an APG radio group or native select with its current value announced; saved announced politely |
| Keyboard support | Per element type |
| ARIA | Native or `role="radiogroup"` |
| Interaction patterns | A change asks for confirmation when demoting an admin or suspending; saved via a Server Action that revalidates P09 and P10 |
| Validation rules | Values from the generated enums |
| Loading behavior | Changing |
| Error behavior | `403` `ADMIN_ONLY_FIELDS`; `404` → P12 |
| Content rules | Status labels: Active, Pending, Suspended |
| Do | Show the value that the server saved, not the requested one |
| Don't | Allow changing one's own role here |
| Dependencies | P10-S2; `PATCH /api/users/{id}` |

### C44 — Delete user

| Field | Definition |
| --- | --- |
| Name | Delete user (confirmed) |
| Purpose | Remove a user permanently |
| Inputs | User id and name |
| States | idle · confirming · deleting · deleted · failed |
| Accessibility | The confirmation is an APG alert dialog naming the user, initial focus on cancel |
| Keyboard support | Escape cancels; Tab cycles within the confirmation |
| ARIA | `role="alertdialog"`, `aria-labelledby`, `aria-describedby` |
| Interaction patterns | Withheld for the admin's own id; after delete → P09 with the deletion announced |
| Validation rules | Target id is not the signed-in admin's id |
| Loading behavior | Deleting is busy; repeat activation ignored |
| Error behavior | `CANNOT_REMOVE_SELF`; `404` → P12 |
| Content rules | Says it can't be undone and names the user |
| Do | Type-to-confirm is not required (WCAG 3.3.8); a named confirmation is enough |
| Don't | Delete on a single activation |
| Dependencies | P10-S3; `DELETE /api/users/{id}`; Server Action `delete-user` (to add, IC-A2) |

### C49 — Stats period choice

| Field | Definition |
| --- | --- |
| Name | Stats period choice |
| Purpose | Pick day, month or year for sign-up stats |
| Inputs | `Period` (`day`, `month`, `year`) |
| States | `day` · `month` · `year`; loading next period |
| Accessibility | APG radio group; the selection is reflected in the URL |
| Keyboard support | Arrows move and select within the group |
| ARIA | `role="radiogroup"`, `aria-checked` |
| Interaction patterns | Writes `?period=` and reloads the total (`GET /api/stats/users/total`) and series (`GET /api/stats/users/series`, lengths 7 / 12 / 5); the series is always available as a data table |
| Validation rules | Unknown `?period=` falls back to `day` |
| Loading behavior | The previous period's data is kept until the next arrives |
| Error behavior | `403` → P12; backend unreachable → P13 |
| Content rules | Period labels from `lib/stats/constants.ts` (to add) |
| Do | Keep the choice shareable by URL |
| Don't | Recompute totals on the client |
| Dependencies | P11-S1–P11-S3; `GET /api/stats/users/total`; `GET /api/stats/users/series` |

---

## 8. Cross-cutting

### C45 — Live announcer

| Field | Definition |
| --- | --- |
| Name | Live announcer |
| Purpose | One place every state change is announced from (X-S3) |
| Inputs | `announce(message, politeness)` |
| States | polite region · assertive region |
| Accessibility | Two persistent live regions mounted once in the root layout, present before any message so screen readers register them |
| Keyboard support | None |
| ARIA | `role="status"` (polite) and `role="alert"` (assertive), `aria-atomic="true"` |
| Interaction patterns | A repeated identical message is re-announced (cleared then set) |
| Validation rules | Politeness in `ANNOUNCE_POLITENESS` |
| Loading behavior | None |
| Error behavior | None |
| Content rules | Full sentences; no emojis |
| Do | Use assertive only for errors that block the task |
| Don't | Announce every countdown tick |
| Dependencies | X-S3; `lib/announce.ts`; `ANNOUNCE_POLITENESS` |

### C46 — Connection notice

| Field | Definition |
| --- | --- |
| Name | Connection notice (offline/online) |
| Purpose | Tell the user when the browser goes offline and when it is back (X-S2, S9) |
| Inputs | `subscribeOnline`, `readOnline` |
| States | online · offline · back online (for `ONLINE_NOTICE_MS`) |
| Accessibility | Offline announced assertively; back online politely |
| Keyboard support | None |
| ARIA | Via C45 |
| Interaction patterns | While offline, mutations are held with a message; nothing payment-related is retried automatically on reconnect |
| Validation rules | None |
| Loading behavior | None |
| Error behavior | None |
| Content rules | Says what still works (reading the bill) and what doesn't |
| Do | Clear the notice after 3 s online |
| Don't | Block reading |
| Dependencies | X-S2; `lib/network.ts`; `ONLINE_NOTICE_MS` |

### C47 — Skip link

| Field | Definition |
| --- | --- |
| Name | Skip link |
| Purpose | Bypass repeated navigation (2.4.1) |
| Inputs | `MAIN_CONTENT_ID` |
| States | hidden until focused · focused |
| Accessibility | The first focusable element in the document order |
| Keyboard support | Tab reveals; Enter moves focus to main |
| ARIA | Native link to `#main` |
| Interaction patterns | Main has `tabindex="-1"` so focus lands |
| Validation rules | None |
| Loading behavior | None |
| Error behavior | None |
| Content rules | `SKIP_LINK_LABEL` |
| Do | Exist on every page |
| Don't | Point at an element that isn't focusable |
| Dependencies | All pages; `SKIP_LINK_LABEL`, `MAIN_CONTENT_ID` |

### C48 — Data attribution link

| Field | Definition |
| --- | --- |
| Name | Data attribution link |
| Purpose | Credit CoinGecko wherever its data appears (X-S1, `V-BR17`) |
| Inputs | `COINGECKO_ATTRIBUTION`, `COINGECKO_API_URL`, `GECKOTERMINAL_ATTRIBUTION`, `GECKOTERMINAL_URL`, `ATTRIBUTION_LOGOS` |
| States | default |
| Accessibility | The logo image has alt text from `ATTRIBUTION_LOGOS`; the link names the destination and the new tab (C10) |
| Keyboard support | Native link |
| ARIA | None beyond native |
| Interaction patterns | Travels with the data block it credits, including in print (C35) |
| Validation rules | Brand Kit logo only (`TEAM_BRIEFING.md` §3) |
| Loading behavior | Present even while the data it credits is loading |
| Error behavior | None |
| Content rules | "Powered by CoinGecko API" for prices and FX; "On-chain data provided by GeckoTerminal" for on-chain wallet and safety data |
| Do | Include on P01 (rate), P02 (picker, quote, safety), P03 (receipt), P04 (preview) |
| Don't | Use a screenshot of the logo |
| Dependencies | X-S1; `ATTRIBUTION_LOGOS`; C10 |

---

## 9. Message rules

Every message says **what happened**, **whether money moved**, and **the one next step**. Copy lives in `lib/pay/constants.ts` (`PAY_ERROR_COPY`, `FIELD_ERROR_COPY` and the named wallet constants); the action label comes from `ACTION_LABEL`. Assertive = blocks the current task; polite = informs.

| ID | Code | Message rule | Copy constant | Action (`PAY_ERROR_ACTION`) | Politeness |
| --- | --- | --- | --- | --- | --- |
| E-VALIDATION | `VALIDATION` | Name each field from `fields[]`; nothing was sent | `PAY_ERROR_COPY.VALIDATION` + `FIELD_ERROR_COPY` | `fixFields` | Assertive |
| E-NOT_FOUND | `NOT_FOUND` | The bill or receipt doesn't exist; check the link | `PAY_ERROR_COPY.NOT_FOUND` | `none` | Assertive (page-level P12) |
| E-INVOICE_NOT_PAYABLE | `INVOICE_NOT_PAYABLE` | This bill can't be paid any more, with its status; link to receipt when `PAID` | `PAY_ERROR_COPY.INVOICE_NOT_PAYABLE` | `none` | Assertive |
| E-QUOTE_EXPIRED | `QUOTE_EXPIRED` | The price changed; nothing was charged; get a new price | `PAY_ERROR_COPY.QUOTE_EXPIRED` | `requote` | Assertive |
| E-PRICE_UNAVAILABLE | `PRICE_UNAVAILABLE` | No live price right now; nothing was charged; try again | `PAY_ERROR_COPY.PRICE_UNAVAILABLE` | `retry` | Assertive |
| E-ROUTE_UNAVAILABLE | `ROUTE_UNAVAILABLE` | This token can't pay this bill; nothing was charged; pick another | `PAY_ERROR_COPY.ROUTE_UNAVAILABLE` | `pickAnotherToken` | Assertive |
| E-ROUTING_UNAVAILABLE | `ROUTING_UNAVAILABLE` | The swap service is busy; nothing was charged; try again | `PAY_ERROR_COPY.ROUTING_UNAVAILABLE` | `retry` | Assertive |
| E-RPC_UNAVAILABLE | `RPC_UNAVAILABLE` | The Solana network is busy; nothing was charged; try again | `PAY_ERROR_COPY.RPC_UNAVAILABLE` | `retry` | Assertive |
| E-RATE_LIMITED | `RATE_LIMITED` | Too many tries; wait N seconds (C27) | `PAY_ERROR_COPY.RATE_LIMITED` | `wait` | Polite |
| E-INSUFFICIENT_BALANCE | `INSUFFICIENT_BALANCE` | The wallet doesn't hold enough; nothing was charged; work out a new plan | `PAY_ERROR_COPY.INSUFFICIENT_BALANCE` | `replan` | Assertive |
| E-SIMULATION_FAILED | `SIMULATION_FAILED` | The payment wouldn't go through; nothing was charged; pick another token | `PAY_ERROR_COPY.SIMULATION_FAILED` | `pickAnotherToken` | Assertive |
| E-AMOUNT_TOO_SMALL | `AMOUNT_TOO_SMALL` | Too small for this token to a new wallet; nothing was charged; pick another (USDC) | `PAY_ERROR_COPY.AMOUNT_TOO_SMALL` | `pickAnotherToken` | Assertive |
| E-SPONSOR_UNAVAILABLE | `SPONSOR_UNAVAILABLE` | Fee cover is off; nothing was charged; pay your own fee with a little SOL | `PAY_ERROR_COPY.SPONSOR_UNAVAILABLE` | `payOwnFee` | Assertive |
| E-F1 | `BELOW_MIN` | Below the smallest bill; state the minimum in the currency | `FIELD_ERROR_COPY.BELOW_MIN` | `fixFields` | Assertive on submit |
| E-F2 | `ABOVE_MAX` | Above the largest bill; state the maximum | `FIELD_ERROR_COPY.ABOVE_MAX` | `fixFields` | Assertive on submit |
| E-F3 | `INVALID_ADDRESS` | Not a Solana wallet address | `FIELD_ERROR_COPY.INVALID_ADDRESS` | `fixFields` | Assertive on submit |
| E-F4 | `NETWORK_DISABLED` | Real-money payments are off; use devnet | `FIELD_ERROR_COPY.NETWORK_DISABLED` | `fixFields` | Assertive on submit |
| E-F5 | `INVALID` | Check this value | `FIELD_ERROR_COPY.INVALID` | `fixFields` | Assertive on submit |
| E-W1 | Wallet declined | The wallet didn't sign; nothing was charged; approve again while the price holds | `SIGNING_FAILED` | Approve again (C20) | Assertive |
| E-W2 | Can't sign | This wallet can't sign; nothing was charged; use another wallet | `SIGNER_UNAVAILABLE` | Change wallet (C13) | Assertive |
| E-W3 | Fee payer changed | The wallet changed who pays the fee; nothing was charged; get a new price | `FEE_PAYER_CHANGED` | `requote` | Assertive |
| E-W4 | Landing timed out | Not landed yet; it may still land; keep waiting or check the receipt later | `LANDING_TIMED_OUT` | Keep waiting (C23) | Polite |
| E-W5 | Leg failed | An earlier leg landed, this one didn't; part is paid; pay the rest | `LANDING_FAILED` | Pay the rest (C22) | Assertive |

Rules that hold for every message: never show raw codes, HTTP statuses or stack text; never say "paid" unless the server status is `PAID`; never blame the user; one action per message.

## 10. Status label rules

A status is **never conveyed by colour alone**: every status has its text label, and any icon has a text alternative.

| Enum | Values | Label source |
| --- | --- | --- |
| `IntentStatus` | `OPEN` Awaiting payment · `PARTIAL` Part paid · `PAID` Paid · `UNMATCHED` Needs review · `EXPIRED` Expired · `CANCELLED` Cancelled | `INVOICE_STATUS_MARKS` (`lib/bill/constants.ts`) |
| `PaymentStatus` | `PENDING` Confirming · `CONFIRMED` Confirmed · `SHORT` Short · `UNMATCHED` Not matched · `DUPLICATE` Paid twice · `FAILED` Failed | `LEG_STATUS_MARKS` (`lib/receipt/constants.ts`) |
| `SafetyLevel` | `SAFE` Safe to pay with · `CAUTION` Low liquidity, may cost more · `RISKY` Risky token · `UNKNOWN` Can't check | `SAFETY_LABEL` (`lib/pay/picker-constants.ts`) |
| Safety check state | unchecked · checking · failed | `SAFETY_STATE_LABEL` |
| Dust leg | waiting · submitting · submitted · landed · failed | `LEG_COPY` (`lib/pay/pay-copy.ts`) |

Raw enum values never appear in copy; each value is labelled exactly once, in the constant named.

## 11. Contract index

| ID | Contract | Sections |
| --- | --- | --- |
| C01 | Currency choice | P01-S3 |
| C02 | Amount entry | P01-S3, P01-S4 |
| C03 | Wallet address entry | P01-S3 |
| C04 | Note entry | P01-S3 |
| C05 | Network choice | P01-S2, P01-S3 |
| C06 | Live rate indication | P01-S4 |
| C07 | Create invoice | P01-S3, P01-S5 |
| C08 | Share target | P01-S5, P02-S9 |
| C09 | Copy to clipboard | P01-S5, P02-S1, P02-S9, P03-S4 |
| C10 | External link | P02-S8, P02-S10, P03-S3, X-S1 |
| C11 | Error recovery action | P01-S3, P02-S4, P02-S6–S8, P04-S2 |
| C12 | Wallet chooser | P02-S3 |
| C13 | Wallet account control | P02-S3 |
| C14 | Token option choice | P02-S4 |
| C15 | Safety detail disclosure | P02-S5, P04-S3 |
| C16 | Risky token confirmation | P02-S4, P02-S5 |
| C17 | Dust plan | P02-S6 |
| C18 | Fee cover toggle | P02-S6, P02-S7 |
| C19 | Price hold | P02-S7 |
| C20 | Approve and pay | P02-S8 |
| C21 | Leg progress | P02-S8 |
| C22 | Pay the rest | P02-S2, P02-S8 |
| C23 | Payment status watcher | P02-S2 |
| C24 | Blink action | P02-S9 |
| C25 | Open in wallet app | P02-S3 |
| C26 | Test money links | P02-S10 |
| C27 | Retry-after countdown | All |
| C28 | Preview from checkout | P02 (P04-S1–S3) |
| C29 | Preview address entry | P04-S1 |
| C30 | Sample wallet | P04-S1 |
| C31 | Holdings list | P04-S2 |
| C32 | Safety checks queue | P04-S3 |
| C33 | Plan trial | P04-S4 |
| C34 | Receipt payments ledger | P03-S3 |
| C35 | Print receipt | P03-S4 |
| C36 | Sign-in form | P05-S1 |
| C37 | Registration form | P06-S1 |
| C38 | Profile form | P08-S1 |
| C39 | Password change form | P08-S2 |
| C40 | Theme choice | P08-S3 |
| C50 | Sign out | P08-S4 |
| C41 | Users pagination | P09-S1, P09-S3 |
| C42 | Create user | P09-S2 |
| C43 | Role and status change | P10-S2 |
| C44 | Delete user | P10-S3 |
| C49 | Stats period choice | P11-S1–S3 |
| C45 | Live announcer | X-S3 |
| C46 | Connection notice | X-S2 |
| C47 | Skip link | All pages |
| C48 | Data attribution link | X-S1 |

## 12. Assumptions

| ID | Assumption | Type |
| --- | --- | --- |
| IC-A1 | No hooks exist yet for `GET /api/fx`, `GET /api/invoices/limits`, `GET /api/health`, `GET /api/pay/{id}/links`, `POST /api/invoices`, `POST /api/preview/plan` or the Blink action; C01–C08, C24 and C33 need them added in `lib/hooks/` (Phase 7) | Build gap, not a scope change |
| IC-A2 | No Server Actions exist yet for role/status change or delete user (C43, C44); only `create-user.ts` exists | Build gap |
| IC-A3 | Whether the note accepts newlines is confirmed against the backend's `CreateInvoiceDto` validation at build time; until then C04 is single-line | To verify |
| IC-A4 | C39 targets `POST /api/users/me/password`, which the backend does not publish (Phase 1 A4) | **No endpoint** |
| IC-A5 | Search and filters for C41 are **No endpoint** (Phase 3 IA-A3) | **No endpoint** |
