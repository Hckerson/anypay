import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { announce } from "@/lib/announce";
import { useTokenSafeties } from "@/lib/hooks/use-token-safety";
import {
    PREVIEW_COPY,
    PREVIEW_SAFETY_AUTO_COUNT,
    PREVIEW_SAFETY_CONCURRENCY,
} from "@/lib/pay/picker-constants";
import { payKeys } from "@/lib/pay/query-keys";
import { requestedMints, runnableMints } from "@/lib/pay/safety-queue";

export const usePreviewSafety = (mints: readonly string[]) => {
    const client = useQueryClient();
    const [limit, setLimit] = useState(PREVIEW_SAFETY_AUTO_COUNT);
    const [manual, setManual] = useState<ReadonlySet<string>>(() => new Set());
    const announced = useRef(0);

    const settled = (mint: string) => {
        const status = client.getQueryState(payKeys.safety(mint))?.status;
        return status === "success" || status === "error";
    };
    const requested = requestedMints(mints, limit, manual);
    const running = runnableMints(
        requested,
        settled,
        PREVIEW_SAFETY_CONCURRENCY,
    );
    const results = useTokenSafeties(mints, running);
    const done = requested.filter(settled).length;
    const batchDone = requested.length > 0 && done === requested.length;

    useEffect(() => {
        if (!batchDone || done === announced.current) return;
        announced.current = done;
        announce(PREVIEW_COPY.checked(done));
    }, [batchDone, done]);

    const check = useCallback(
        (mint: string) => setManual((prev) => new Set(prev).add(mint)),
        [],
    );
    const checkNext = useCallback(
        () => setLimit((prev) => prev + PREVIEW_SAFETY_AUTO_COUNT),
        [],
    );

    const checkAll = useCallback(
        () => setLimit(Number.POSITIVE_INFINITY),
        [],
    );

    return {
        results,
        requested: new Set(requested),
        check,
        checkNext,
        checkAll,
        hasMore: mints.some((mint) => !requested.includes(mint)),
    };
};
