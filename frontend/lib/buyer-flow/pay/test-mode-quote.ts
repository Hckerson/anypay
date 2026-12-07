import { formatInteger } from "@/lib/buyer-flow/money";
import { getTestInvoice } from "@/lib/buyer-flow/pay/test-mode";
import { randomTestCode, readTestMap, TEST_STORAGE_KEYS, writeTestMap } from "@/lib/buyer-flow/pay/test-mode-storage";
import type { IntegerString, LockedQuote, TokenOption } from "@/lib/buyer-flow/types/contracts";

export function createTestQuote(invoiceId: string, token: TokenOption): LockedQuote {
    const revisions = readTestMap<IntegerString>(TEST_STORAGE_KEYS.quoteRevisions);
    const revision = BigInt(revisions[invoiceId] ?? "0") + BigInt("1");
    revisions[invoiceId] = `${revision}`;
    writeTestMap(TEST_STORAGE_KEYS.quoteRevisions, revisions);
    const deltaBps = revision === BigInt("1") ? BigInt("0") : BigInt("18") + revision * BigInt("7");
    const base = BigInt(token.requiredBaseUnits);
    const movement = BigInt(crypto.getRandomValues(new Uint16Array(1))[0] % 81) - BigInt("40");
    const totalDelta = deltaBps + movement;
    const adjusted = (base * (BigInt("10000") + totalDelta)) / BigInt("10000");
    return {
        id: `TQ-${randomTestCode(7)}`,
        tokenMint: token.mint,
        tokenSymbol: token.symbol,
        inputBaseUnits: `${adjusted}`,
        inputDisplay: formatInteger(adjusted, token.decimals),
        usdcOutputMinor: getTestInvoice(invoiceId).usdcTargetMinor,
        premiumBps: token.safety === "safe" ? "0" : token.safety === "premium" ? "120" : "240",
        refreshDeltaBps: `${totalDelta}`,
        expiresAt: new Date(Date.now() + 55_000 + Math.floor(Math.random() * 10_001)).toISOString(),
    };
}
