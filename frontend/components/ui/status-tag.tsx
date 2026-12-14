"use client";

import { motion } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { StatusTagLabel } from "@/components/ui/status-tag-label";
import { StatusTagMark } from "@/components/ui/status-tag-mark";
import { useStatusTag } from "@/lib/hooks/use-status-tag";
import { STATUS_TAG_MOTION, STATUS_TAG_TINT, type TagState, type UseStatusTagOptions } from "@/lib/ui/status-tag";
import { cn } from "@/lib/utils/cn";

type StatusTagProps<K extends string> = UseStatusTagOptions<K> & {
    className?: string;
};

export function StatusTag<K extends string>({ state, states, announceAfter, className }: StatusTagProps<K>) {
    const reduced = usePrefersReducedMotion();
    const { current, key, labels, settled } = useStatusTag({ state, states, announceAfter });
    const kind = current.kind ?? "idle";
    const marked = (Object.values(states) as TagState[]).some((entry) => entry.kind && entry.kind !== "idle");

    return (
        <motion.span
            initial={false}
            animate={{ scale: !reduced && (kind === "done" || kind === "failed") ? [1, 1.08, 1] : 1 }}
            transition={reduced ? STATUS_TAG_MOTION.instant : STATUS_TAG_MOTION.pop}
            className={cn(
                "relative inline-flex h-6 items-center gap-1.5 overflow-hidden rounded-full px-2.5 text-label",
                "transition-colors duration-(--durations-normal) ease-(--timing-functions-out)",
                STATUS_TAG_TINT[current.tone ?? "neutral"],
                className,
            )}
        >
            {kind === "busy" && !reduced ? (
                <motion.span
                    aria-hidden
                    initial={{ x: "-120%" }}
                    animate={{ x: "320%" }}
                    transition={STATUS_TAG_MOTION.sheen}
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-[linear-gradient(100deg,transparent,currentColor,transparent)] opacity-20"
                />
            ) : null}
            {marked ? <StatusTagMark kind={kind} reduced={reduced} /> : null}
            <StatusTagLabel label={current.label} stateKey={key} firstLabel={labels[0]} reduced={reduced} />
            <span className="sr-only" role="status" aria-live="polite">
                {settled}
            </span>
        </motion.span>
    );
}
