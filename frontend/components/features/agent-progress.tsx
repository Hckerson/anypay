"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { PROGRESS_COPY } from "@/lib/preview/copy";
import {
    AGENT_CELL,
    AGENT_COUNT,
    AGENT_GRID,
    AGENT_GRID_CELLS,
    AGENT_PULSE,
    AGENT_PULSE_FRAMES,
    AGENT_REST,
    AGENT_ROOT,
    AGENT_TICK_MS,
    AGENT_TIMER,
    AGENT_VERB,
} from "@/lib/ui/agent-progress";
import { cn } from "@/lib/utils/cn";

type AgentProgressProps = {
    label?: string;
    running: boolean;
    done: number;
    total: number;
    className?: string;
};

const formatElapsed = (totalSeconds: number) => {
    const safe = Math.max(0, totalSeconds);
    const minutes = Math.floor(safe / 60);
    const seconds = (safe % 60).toFixed(1);
    return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
};

export function AgentProgress({ label = PROGRESS_COPY.verb, running, done, total, className }: AgentProgressProps) {
    const reduce = usePrefersReducedMotion();
    const [elapsed, setElapsed] = useState(0);

    useEffect(() => {
        if (!running) return;
        const startedAt = performance.now();
        const timer = window.setInterval(() => setElapsed((performance.now() - startedAt) / 1000), AGENT_TICK_MS);
        return () => window.clearInterval(timer);
    }, [running]);

    return (
        <span className={cn(AGENT_ROOT, className)}>
            {running ? (
                <>
                    <span aria-hidden className={AGENT_GRID}>
                        {AGENT_GRID_CELLS.map(({ id, delay }) => (
                            <motion.span
                                key={id}
                                className={AGENT_CELL}
                                initial={false}
                                animate={reduce ? AGENT_REST : AGENT_PULSE_FRAMES}
                                transition={reduce ? { duration: 0 } : { ...AGENT_PULSE, delay }}
                            />
                        ))}
                    </span>
                    <span className={AGENT_VERB}>{label}</span>
                    <span aria-hidden className={AGENT_TIMER}>
                        {formatElapsed(elapsed)}
                    </span>
                </>
            ) : null}
            <span
                role="progressbar"
                aria-label={PROGRESS_COPY.label}
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={done}
                aria-valuetext={PROGRESS_COPY.valueText(done, total)}
                className={AGENT_COUNT}
            >
                {PROGRESS_COPY.count(done, total)}
            </span>
        </span>
    );
}
