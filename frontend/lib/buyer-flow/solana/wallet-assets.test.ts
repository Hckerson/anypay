import { describe, expect, it } from "vitest";
import { buildWalletAssets } from "@/lib/buyer-flow/solana/wallet-assets";

describe("connected wallet devnet assets", () => {
  it("includes native SOL and combines token accounts by mint", () => {
    const assets = buildWalletAssets(1_250_000_000, [
      { mint: "So11111111111111111111111111111111111111112", tokenAmount: { amount: "2500000", decimals: 6 } },
      { mint: "So11111111111111111111111111111111111111112", tokenAmount: { amount: "750000", decimals: 6 } },
      { mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", tokenAmount: { amount: "0", decimals: 2 } },
    ]);

    expect(assets).toHaveLength(2);
    expect(assets[0]).toMatchObject({ symbol: "SOL", balanceBaseUnits: "1250000000", displayBalance: "1.25" });
    expect(assets[1]).toMatchObject({ symbol: "wSOL", balanceBaseUnits: "3250000", displayBalance: "3.25" });
  });

  it("rejects inconsistent token decimals instead of presenting a false balance", () => {
    expect(() => buildWalletAssets(0, [
      { mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", tokenAmount: { amount: "100", decimals: 2 } },
      { mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", tokenAmount: { amount: "100", decimals: 3 } },
    ])).toThrow("reported inconsistent decimals");
  });

  it("rejects malformed RPC balances instead of presenting them", () => {
    expect(() => buildWalletAssets(0, [
      { mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", tokenAmount: { amount: "1.5", decimals: 2 } },
    ])).toThrow("malformed token balance");
    expect(() => buildWalletAssets(Number.MAX_SAFE_INTEGER + 1, [])).toThrow("invalid native SOL balance");
  });
});
