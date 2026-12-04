"use client";

import type { WorkloadBarPart } from "@/lib/types/team";
import {
    splitAt,
    workloadFill,
    workloadOpenFill,
    workloadOverFill,
} from "@/components/patterns/team/workload";
import { WorkloadTick } from "@/components/patterns/team/workload-tick";
import { cn } from "@/lib/utils/cn";

export interface WorkloadBarProps {
    assigned: number;
    capacity?: number;
    className?: string;
    done?: number;
    mark?: number;
    max: number;
    parts?: WorkloadBarPart[];
    revealed: boolean;
}

export function WorkloadBar({
    assigned,
    capacity,
    className,
    done,
    mark,
    max,
    parts,
    revealed,
}: WorkloadBarProps) {
    const solid = done === undefined ? assigned : Math.min(done, assigned);
    const { over, within } = splitAt(
        parts ?? [
            { done: done !== undefined, fill: workloadFill, value: solid },
            { fill: workloadOpenFill, value: assigned - solid },
        ],
        capacity ?? assigned,
    );
    const toPercent = (value: number) =>
        `${max > 0 ? Math.min(100, (value / max) * 100) : 0}%`;
    return (
        <div
            aria-hidden
            data-slot="workload-bar"
            className={cn("relative h-2 w-full", className)}
        >
            <div className="bg-muted flex h-full w-full overflow-hidden rounded-full">
                <div
                    data-slot="workload-bar-parts"
                    className="flex h-full origin-left transition-transform duration-(--durations-slower) ease-(--timing-functions-out) motion-reduce:transition-none"
                    style={{
                        transform: revealed ? "scaleX(1)" : "scaleX(0)",
                        width: toPercent(assigned),
                    }}
                >
                    {within.map((part, index) => (
                        <div
                            key={index}
                            className="h-full"
                            style={{
                                backgroundColor: part.fill,
                                flexGrow: part.value,
                            }}
                        />
                    ))}
                    {over > 0 && (
                        <div
                            className="h-full"
                            style={{
                                backgroundImage: workloadOverFill,
                                flexGrow: over,
                            }}
                        />
                    )}
                </div>
            </div>
            {capacity !== undefined && (
                <WorkloadTick at={toPercent(capacity)} />
            )}
            {mark !== undefined && <WorkloadTick at={toPercent(mark)} />}
        </div>
    );
}
