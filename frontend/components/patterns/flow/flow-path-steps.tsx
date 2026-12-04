"use client";

import type { FlowPathStep } from "@/lib/types/flow";
import { cn } from "@/lib/utils/cn";

export function FlowPathSteps({
    className,
    steps,
}: {
    className?: string;
    steps: FlowPathStep[];
}) {
    return (
        <ol
            className={cn(
                "flex flex-wrap items-center gap-x-1.5 text-sm",
                className,
            )}
        >
            {steps.map((step, index) => (
                <li
                    key={`${step.label}-${index}`}
                    className="flex items-center gap-1.5"
                >
                    {index > 0 && (
                        <span aria-hidden className="text-muted-foreground">
                            →
                        </span>
                    )}
                    <span className="font-medium whitespace-nowrap">
                        {step.label}
                    </span>
                </li>
            ))}
        </ol>
    );
}
