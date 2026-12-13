"use client";

import { motion } from "motion/react";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/constants";
import type { UserRole } from "@/lib/types/users";
import { DEVL_ROLE_PILL } from "@/lib/ui/admin-users";
import { cn } from "@/lib/utils/cn";

export function UserRolePill({ role }: { role: UserRole }) {
    const reduce = usePrefersReducedMotion();
    return (
        <motion.span
            key={role}
            animate={{ opacity: 1, scale: 1 }}
            className={cn("inline-flex h-6 items-center rounded-full px-2.5 text-caption font-medium", DEVL_ROLE_PILL[role])}
            initial={reduce ? { opacity: 0.6 } : { opacity: 0.6, scale: 0.95 }}
            transition={{ duration: MOTION_DURATION.normal, ease: MOTION_EASE.out }}
        >
            {USERS_COPY.roles[role].label}
        </motion.span>
    );
}
