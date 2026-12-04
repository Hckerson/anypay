"use client";

import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { SkeletonText, useBlockState } from "@/components/patterns/block-state";
import { Details } from "@/components/patterns/details";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils/cn";
import { usePagerFocus } from "./use-pager-focus";

interface DataTablePagerProps {
    children?: ReactNode;
    className?: string;
    detail?: ReactNode;
    from: number;
    onNext: () => void;
    onPrevious: () => void;
    to: number;
    total: number;
}

function DataTablePager({
    children,
    className,
    detail,
    from,
    onNext,
    onPrevious,
    to,
    total,
}: DataTablePagerProps) {
    const state = useBlockState();
    const loading = state === "loading";
    const { nextRef, pressNext, pressPrevious, previousRef } =
        usePagerFocus(loading);
    const canPrevious = !loading && from > 1;
    const canNext = !loading && to < total;

    if (state === "empty" || state === "error") return null;

    return (
        <div
            className={cn(
                "flex flex-wrap items-center justify-between gap-x-4 gap-y-2",
                className,
            )}
        >
            <p
                className="text-muted-foreground text-xs whitespace-nowrap tabular-nums"
                aria-live="polite"
            >
                {loading ? (
                    <SkeletonText className="w-24" />
                ) : (
                    <Details>
                        {`${formatNumber(total === 0 ? 0 : from)}–${formatNumber(to)} of ${formatNumber(total)}`}
                        {detail}
                    </Details>
                )}
            </p>
            <div className="flex flex-wrap items-center gap-2">
                {children}
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        ref={previousRef}
                        disabled={!canPrevious}
                        onClick={() => {
                            pressPrevious();
                            onPrevious();
                        }}
                    >
                        <IconChevronLeft data-icon="inline-start" />
                        Previous
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        ref={nextRef}
                        disabled={!canNext}
                        onClick={() => {
                            pressNext();
                            onNext();
                        }}
                    >
                        Next
                        <IconChevronRight data-icon="inline-end" />
                    </Button>
                </div>
            </div>
        </div>
    );
}

export { DataTablePager };
export type { DataTablePagerProps };
