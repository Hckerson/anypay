import type { TokenOptionDto } from "@/lib/contract/schemas";
import { usePreviewSafety } from "@/lib/hooks/use-preview-safety";
import type { RowSafety } from "@/lib/types/preview-safety";

export const useHoldingsSafety = (tokens: readonly TokenOptionDto[]) => {
    const mints = tokens.map((t) => t.mint);
    const queue = usePreviewSafety(mints);
    const byMint = new Map<string, RowSafety>(
        tokens.map((t, i) => {
            const q = queue.results[i];
            const requested = queue.requested.has(t.mint);
            return [
                t.mint,
                {
                    level: q?.data?.level ?? t.safety,
                    result: q?.data,
                    requested,
                    pending: requested && q?.status === "pending",
                    failed: q?.status === "error",
                },
            ];
        }),
    );
    const requested = [...queue.requested];
    const done = requested.filter((m) => {
        const s = byMint.get(m);
        return s && !s.pending;
    }).length;
    return {
        of: (mint: string) => byMint.get(mint),
        check: queue.check,
        checkNext: queue.checkNext,
        hasMore: queue.hasMore,
        done,
        total: requested.length,
        running: done < requested.length,
    };
};
