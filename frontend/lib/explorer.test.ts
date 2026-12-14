import { describe, expect, it } from "vitest";
import { explorerAccountUrl, explorerTxUrl } from "./explorer";

describe("explorer", () => {
    it("adds the devnet cluster only on devnet", () => {
        expect(explorerAccountUrl("Abc", "DEVNET")).toBe(
            "https://solscan.io/account/Abc?cluster=devnet",
        );
        expect(explorerAccountUrl("Abc", "MAINNET")).toBe(
            "https://solscan.io/account/Abc",
        );
    });

    it("builds transaction links", () => {
        expect(explorerTxUrl("Sig", "DEVNET")).toBe(
            "https://solscan.io/tx/Sig?cluster=devnet",
        );
        expect(explorerTxUrl("Sig", "MAINNET")).toBe("https://solscan.io/tx/Sig");
    });
});
