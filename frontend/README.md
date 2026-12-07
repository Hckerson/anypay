# AnyPay frontend

The frontend is a Next.js App Router invoice and buyer checkout experience. Development and test runs use the realistic local simulation in `lib/buyer-flow/data.ts`. Production builds use the HTTP API client in `lib/buyer-flow/api.ts`; live wallet transaction signing is not enabled in the UI yet.

## Routes and flow

- `/` — Enter an invoice amount, currency, destination wallet, and optional note. The page shows an indicative FX estimate and creates an invoice.
- `/pay/[id]` — Review the invoice, connect Phantom or Solflare, inspect read-only Solana devnet balances, and load token options and quotes from either the local simulation or the API.
- `/receipt/[id]` — Show the receipt and reconciliation.

In simulation mode, FX, token options, quotes, payment progress, and receipts are generated locally with variable market values and network-like delays. Simulated invoices and receipts are stored in browser local storage. No transaction is signed, sent, or verified.

Production mode sends requests to `NEXT_PUBLIC_BUYER_API_URL` (default `http://localhost:8080/api`). The current frontend maps invoice creation/lookup, quote creation, payment submission/status, and receipt lookup to the backend routes. FX, payment-token scanning, and wallet preview are also routed through the client, but corresponding backend endpoints are not currently implemented. Those production calls will return API errors until the backend exposes them.

The connected wallet currently provides its public address and read-only balances only. The checkout UI deliberately disables payment submission outside simulation mode until transaction signing and submission are connected end to end. Blink URL generation is not yet exposed by the backend. The backend's default port is 5000; use `NEXT_PUBLIC_BUYER_API_URL=http://localhost:8080/api` only when the API is actually listening on port 8080. Since the request runs in the buyer's browser, `localhost` refers to that buyer's own computer, not a remote server.

To explicitly run the simulator in a production build, set `NEXT_PUBLIC_BUYER_API_MODE=simulation`. To force API mode in development or tests, set it to `api`. When omitted, non-production builds simulate and production builds call the API.

## Run locally

```bash
pnpm install
cd frontend
pnpm dev
```

For phone testing, use the computer's private IPv4 address on the same Wi-Fi network. Wallet-app connection may require HTTPS; ordinary preview pages can be tested over LAN HTTP.

## Validate

Run these commands from `frontend/`:

```bash
pnpm test
pnpm type-check
pnpm lint
pnpm build
```

## Structure

```text
app/                         App Router pages and route-level loading/error states
components/buyer-flow/
  common/                    Header, network controls, disclosures, and error UI
  invoice/                   Invoice form and share outputs
  pay/                       Wallet controls, checkout, token choices, and quotes
  providers/                 Wallet, network, and React Query providers
  receipt/                   Receipt status, reconciliation, and proof display
  ui/                        Shared buttons, cards, inputs, and loading UI
lib/buyer-flow/
  api.ts                     Mode switch, HTTP routes, and response mapping
  data.ts                    Stateful, randomized local buyer-flow simulator
  hooks/                     Query and mutation hooks
  pay/                       Test-mode fixtures, quotes, and local storage
  solana/                    Wallet helpers and read-only devnet balance query
  types/                     Frontend contracts
  validations/               Invoice form validation
styles/                      Buyer-flow design tokens and component styles
```

## Work needed before production payments

Implement the missing FX, token-scan, and wallet-preview backend endpoints; add Blink output to the invoice response; then connect wallet transaction signing, payment submission, and server-confirmed receipt polling. Validate cross-device invoice loading and the complete flow against the intended networks before treating this as production-ready.
