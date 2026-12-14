"use client";

import { useRouter } from "next/navigation";
import { useId, type ReactNode } from "react";
import { PaginationIcon } from "@/components/patterns/pagination-icon";
import { PAGINATION_COPY } from "@/lib/pagination";
import { PAGINATION_COMPACT, PAGINATION_ROW, PAGINATION_SELECT, PAGINATION_SELECT_WRAP, PAGINATION_TOTAL } from "@/lib/ui/pagination";

type PaginationCompactProps = { count: number; current: number; hrefFor: (page: number) => string; prev: ReactNode; next: ReactNode };

export function PaginationCompact({ count, current, hrefFor, prev, next }: PaginationCompactProps) {
    const router = useRouter();
    const selectId = useId();
    return (
        <div className={PAGINATION_ROW}>
            {prev}
            <div className={PAGINATION_COMPACT}>
                <label htmlFor={selectId}>{PAGINATION_COPY.select}</label>
                <span className={PAGINATION_SELECT_WRAP}>
                    <select
                        id={selectId}
                        className={PAGINATION_SELECT}
                        value={current}
                        onChange={(event) => router.push(hrefFor(Number(event.target.value)), { scroll: false })}
                    >
                        {Array.from({ length: count }, (_, i) => (
                            <option key={i + 1} value={i + 1}>
                                {i + 1}
                            </option>
                        ))}
                    </select>
                    <PaginationIcon path="down" />
                </span>
                <span className={PAGINATION_TOTAL}>{PAGINATION_COPY.of(count)}</span>
            </div>
            {next}
        </div>
    );
}
