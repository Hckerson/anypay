"use client";

import { AnimatePresence, motion } from "motion/react";
import { STATUS_TAG_MOTION, type TagKind } from "@/lib/ui/status-tag";
import { cn } from "@/lib/utils/cn";

const { swap, draw, leave, instant } = STATUS_TAG_MOTION;

const GLYPH = "col-start-1 row-start-1 size-3";

export function StatusTagMark({ kind, reduced }: { kind: TagKind; reduced: boolean }) {
    return (
        <span aria-hidden className="relative -ml-0.5 grid size-3 place-items-center">
            <AnimatePresence initial={false} mode="popLayout">
                {kind === "busy" ? (
                    <motion.svg
                        key="busy"
                        viewBox="0 0 16 16"
                        fill="none"
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.6, transition: leave }}
                        transition={reduced ? instant : swap}
                        className={GLYPH}
                    >
                        <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
                        <path
                            d="M8 2a6 6 0 0 1 6 6"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            className={cn(!reduced && "origin-center animate-spin")}
                        />
                    </motion.svg>
                ) : kind === "done" || kind === "failed" ? (
                    <motion.svg
                        key={kind}
                        viewBox="0 0 16 16"
                        fill="none"
                        exit={{ opacity: 0, transition: leave }}
                        className={GLYPH}
                    >
                        <motion.path
                            d={kind === "done" ? "M3 8.4l3.2 3.1L13 4.8" : "M4 4l8 8M12 4l-8 8"}
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={reduced ? false : { pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={reduced ? instant : draw}
                        />
                    </motion.svg>
                ) : (
                    <motion.span
                        key="idle"
                        initial={{ opacity: 0, scale: 0.4 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.4, transition: leave }}
                        transition={reduced ? instant : swap}
                        className="col-start-1 row-start-1 block size-1.5 rounded-xs bg-current"
                    />
                )}
            </AnimatePresence>
        </span>
    );
}
