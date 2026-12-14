"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { STATS_PERIOD_PARAM } from "@/lib/stats/constants";
import { isStatsPeriod } from "@/lib/stats/period";
import type { StatsPeriod } from "@/lib/types/stats";

export function useStatsPeriod(period: StatsPeriod) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [pending, startTransition] = useTransition();
    const [shown, setShown] = useOptimistic(period);

    const choose = (value: unknown) => {
        if (!isStatsPeriod(value) || value === shown) return;
        const params = new URLSearchParams(searchParams);
        params.set(STATS_PERIOD_PARAM, value);
        startTransition(() => {
            setShown(value);
            router.push(`${pathname}?${params.toString()}`, { scroll: false });
        });
    };

    return { period: shown, pending, choose };
}
