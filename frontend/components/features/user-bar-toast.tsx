"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { motion } from "motion/react";
import type { BarToast } from "@/lib/hooks/use-bar-toast";
import { DEVL_BAR_SURFACE, devlBarMotion } from "@/lib/ui/admin-users";
import { DEVL_ICONS, DEVL_ICON_STROKE } from "@/lib/ui/admin-users-icons";
import { cn } from "@/lib/utils/cn";

export function UserBarToast({ toast, reduce }: { toast: BarToast; reduce: boolean }) {
    return (
        <motion.div
            {...devlBarMotion(reduce)}
            className={cn(DEVL_BAR_SURFACE, "pointer-events-auto flex max-w-full items-center gap-2 px-4 py-2", toast.tone === "failed" && "bg-error dark:bg-popover dark:text-error")}
        >
            <HugeiconsIcon
                icon={toast.tone === "failed" ? DEVL_ICONS.close : DEVL_ICONS.check}
                strokeWidth={DEVL_ICON_STROKE}
                className="size-4 shrink-0 opacity-80"
                aria-hidden="true"
            />
            <span className="truncate">{toast.text}</span>
        </motion.div>
    );
}
