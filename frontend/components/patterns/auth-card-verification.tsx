"use client";

import { MailCheckIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { ReactNode } from "react";
import { useAuthCard } from "@/lib/auth/auth-card-context";
import { AUTH_ICON_STROKE } from "@/lib/auth/constants";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import {
    AUTH_VERIFICATION,
    AUTH_VERIFICATION_BADGE,
    AUTH_VERIFICATION_ICON,
    AUTH_VERIFICATION_TRAVEL,
} from "@/lib/ui/auth-card";
import { cn } from "@/lib/utils/cn";

export function AuthCardVerification({ children }: { children: ReactNode }) {
    const { status } = useAuthCard();
    const reduced = usePrefersReducedMotion();
    if (status !== "verification") return null;
    return (
        <div role="status" className={cn(AUTH_VERIFICATION, !reduced && AUTH_VERIFICATION_TRAVEL)}>
            <span className={AUTH_VERIFICATION_BADGE}>
                <HugeiconsIcon icon={MailCheckIcon} strokeWidth={AUTH_ICON_STROKE} className={AUTH_VERIFICATION_ICON} aria-hidden="true" />
            </span>
            {children}
        </div>
    );
}
