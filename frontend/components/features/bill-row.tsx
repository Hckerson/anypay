"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import type { BillBoxTone, CheckoutIcon } from "@/lib/types/bill-checkout";
import {
    BILL_BOX,
    BILL_BOX_TONE,
    BILL_CARD,
    BILL_REDUCED,
    BILL_ROW,
    BILL_STATUS_INK,
    BILL_STATUS_SWAP,
    BILL_STATUS_WORD,
    BILL_SUBTITLE,
    BILL_SUBTITLE_WRAP,
    BILL_TITLE,
    BILL_VALUE,
} from "@/lib/ui/bill-checkout";
import { cn } from "@/lib/utils/cn";

type BillRowProps = {
    icon: CheckoutIcon;
    tone?: BillBoxTone;
    title: ReactNode;
    status?: { key: string; label: string; tone: BillBoxTone };
    subtitle?: ReactNode;
    wrap?: boolean;
    value?: ReactNode;
    live?: boolean;
    className?: string;
};

export function BillRow({ icon, tone = "due", title, status, subtitle, wrap = false, value, live = false, className }: BillRowProps) {
    const reduced = usePrefersReducedMotion();
    const transition = reduced ? BILL_REDUCED : BILL_STATUS_SWAP;
    const box = reduced ? { opacity: 0 } : { scale: 0.75, opacity: 0 };
    const line = reduced ? { opacity: 0 } : { opacity: 0, y: 2 };

    return (
        <div aria-live={live ? "polite" : undefined} className={cn(BILL_CARD, BILL_ROW, className)}>
            <div className="flex min-w-0 items-center gap-3">
                <div aria-hidden className={cn(BILL_BOX, BILL_BOX_TONE[tone])}>
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                            key={tone}
                            initial={box}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={box}
                            transition={transition}
                            className="flex items-center justify-center"
                        >
                            <HugeiconsIcon icon={icon} strokeWidth={1.8} />
                        </motion.span>
                    </AnimatePresence>
                </div>
                <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                        <p className={BILL_TITLE}>{title}</p>
                        {status ? (
                            <>
                                <span aria-hidden className="text-caption text-text-muted">
                                    •
                                </span>
                                <AnimatePresence mode="wait" initial={false}>
                                    <motion.span
                                        key={status.key}
                                        initial={line}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={reduced ? { opacity: 0 } : { opacity: 0, y: -2 }}
                                        transition={transition}
                                        className={cn(BILL_STATUS_WORD, BILL_STATUS_INK[status.tone])}
                                    >
                                        {status.label}
                                    </motion.span>
                                </AnimatePresence>
                            </>
                        ) : null}
                    </div>
                    {subtitle ? (
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.p
                                key={typeof subtitle === "string" ? subtitle : "subtitle"}
                                initial={line}
                                animate={{ opacity: 1, y: 0 }}
                                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -2 }}
                                transition={transition}
                                className={wrap ? BILL_SUBTITLE_WRAP : BILL_SUBTITLE}
                            >
                                {subtitle}
                            </motion.p>
                        </AnimatePresence>
                    ) : null}
                </div>
            </div>
            {value ? <div className={BILL_VALUE}>{value}</div> : null}
        </div>
    );
}
