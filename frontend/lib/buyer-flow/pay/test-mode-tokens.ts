import { formatInteger } from "@/lib/buyer-flow/money";
import { getTestInvoice } from "@/lib/buyer-flow/pay/test-mode";
import type { TokenOption } from "@/lib/buyer-flow/types/contracts";

export function getTestTokens(invoiceId: string): TokenOption[] {
  const insufficient = invoiceId.toLowerCase().includes("empty");
  const usdcTarget = BigInt(getTestInvoice(invoiceId).usdcTargetMinor);
  const ceilDiv = (value: bigint, divisor: bigint) => (value + divisor - BigInt("1")) / divisor;
  const required = {
    sol: ceilDiv(usdcTarget * BigInt("1000000000"), BigInt("150000000")),
    usdc: usdcTarget,
    bonk: ceilDiv(usdcTarget * BigInt("100000"), BigInt("5000")),
    wif: ceilDiv(usdcTarget * BigInt("1000000"), BigInt("1968000")),
  };
  const balanceFor = (value: bigint) => insufficient ? (value * BigInt("3")) / BigInt("5") : value * BigInt("2") + BigInt("1");
  const balances = {
    sol: balanceFor(required.sol),
    usdc: balanceFor(required.usdc),
    bonk: balanceFor(required.bonk),
    wif: balanceFor(required.wif),
  };
  return [
    {
      mint: "So11111111111111111111111111111111111111112",
      symbol: "SOL",
      name: "Solana",
      decimals: 9,
      balanceBaseUnits: `${balances.sol}`,
      displayBalance: formatInteger(balances.sol, 9),
      requiredBaseUnits: `${required.sol}`,
      requiredDisplay: formatInteger(required.sol, 9),
      safety: "safe",
      safetyLabel: "Safe to pay with",
      reasons: ["High simulated route liquidity", "Low estimated test price impact", "Widely traded asset"],
      coverable: balances.sol >= required.sol,
      priceSource: "geckoterminal",
    },
    {
      mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
      symbol: "USDC",
      name: "USD Coin",
      decimals: 6,
      balanceBaseUnits: `${balances.usdc}`,
      displayBalance: formatInteger(balances.usdc, 6),
      requiredBaseUnits: `${required.usdc}`,
      requiredDisplay: formatInteger(required.usdc, 6),
      safety: "safe",
      safetyLabel: "Safe to pay with",
      reasons: ["Merchant settles in USDC", "No simulated token conversion", "Low expected test slippage"],
      coverable: balances.usdc >= required.usdc,
      priceSource: "geckoterminal",
    },
    {
      mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6mW9M1xRNt3YpB263",
      symbol: "BONK",
      name: "Bonk",
      decimals: 5,
      balanceBaseUnits: `${balances.bonk}`,
      displayBalance: formatInteger(balances.bonk, 5),
      requiredBaseUnits: `${required.bonk}`,
      requiredDisplay: formatInteger(required.bonk, 5),
      safety: "premium",
      safetyLabel: "May cost more",
      reasons: ["Higher simulated route price impact", "Test quote includes a 1.2% premium"],
      coverable: balances.bonk >= required.bonk,
      priceSource: "geckoterminal",
    },
    {
      mint: "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzL5GQfQ7TgqR",
      symbol: "WIF",
      name: "dogwifhat",
      decimals: 6,
      balanceBaseUnits: `${balances.wif}`,
      displayBalance: formatInteger(balances.wif, 6),
      requiredBaseUnits: `${required.wif}`,
      requiredDisplay: formatInteger(required.wif, 6),
      safety: "risky",
      safetyLabel: "Risky",
      reasons: ["Simulated price can move quickly", "Test route has limited liquidity", "A production route may cost more"],
      coverable: balances.wif >= required.wif,
      priceSource: "geckoterminal",
    },
  ];
}
