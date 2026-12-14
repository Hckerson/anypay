"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { motion } from "motion/react";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/constants";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import type { UserActivity as Activity } from "@/lib/types/users";
import { DEVL_ACTIVITY_ICONS, DEVL_ICON_STROKE } from "@/lib/ui/admin-users-icons";

export function UserActivity({ activity, reduce }: { activity: Activity[]; reduce: boolean }) {
    return (
        <section className="flex flex-col gap-3">
            <h3 className="text-caption font-medium text-muted-foreground">{USERS_COPY.drawer.activity}</h3>
            <ol className="relative flex flex-col gap-4">
                <span aria-hidden="true" className="absolute top-3 bottom-3 left-3.25 w-px bg-border" />
                {activity.map((item, i) => (
                    <motion.li
                        key={`${item.kind}-${i}`}
                        animate={{ opacity: 1, y: 0 }}
                        className="relative flex gap-3"
                        initial={reduce ? false : { opacity: 0, y: 4 }}
                        transition={{ duration: MOTION_DURATION.normal, ease: MOTION_EASE.out, delay: 0.08 + Math.min(i, 5) * 0.03 }}
                    >
                        <span className="relative flex size-7 shrink-0 items-center justify-center rounded-full border border-foreground/8 dark:border-foreground/6 bg-background text-muted-foreground [&_svg]:size-3.5">
                            <HugeiconsIcon icon={DEVL_ACTIVITY_ICONS[item.kind]} strokeWidth={DEVL_ICON_STROKE} aria-hidden="true" />
                        </span>
                        <span className="flex min-w-0 flex-col gap-0.5 pt-1">
                            <span className="text-caption leading-5 text-pretty">{item.text}</span>
                            <span className="text-caption text-muted-foreground tabular-nums">{item.when}</span>
                        </span>
                    </motion.li>
                ))}
            </ol>
        </section>
    );
}
