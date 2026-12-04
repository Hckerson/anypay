"use client";

import type { LoadStatus } from "@/lib/types/block-state";
import {
    startTransition,
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

export function useBlockData<T>(
    load: () => Promise<T>,
    { keepData = true } = {},
) {
    const [data, setData] = useState<T | undefined>(undefined);
    const [error, setError] = useState<unknown>(undefined);
    const [status, setStatus] = useState<LoadStatus>("idle");
    const hasData = useRef(false);
    const loadRef = useRef(load);

    useEffect(() => {
        loadRef.current = load;
    }, [load]);

    const reload = useCallback(
        async (options: { clear?: boolean } = {}) => {
            const refresh = keepData && hasData.current && !options.clear;
            if (options.clear) {
                hasData.current = false;
                setData(undefined);
            }
            setStatus(refresh ? "refreshing" : "loading");
            setError(undefined);
            try {
                const next = await loadRef.current();
                hasData.current = true;
                startTransition(() => {
                    setData(next);
                    setStatus("success");
                });
            } catch (caught) {
                startTransition(() => {
                    setError(caught);
                    setStatus("error");
                });
            }
        },
        [keepData],
    );

    const started = useRef(false);
    useEffect(() => {
        if (started.current) return;
        started.current = true;
        void reload();
    }, [reload]);

    return { data, error, reload, status };
}
