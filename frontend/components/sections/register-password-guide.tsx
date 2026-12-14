"use client";

import { CircleIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { PASSWORD_GUIDE_LABEL, PASSWORD_RULE_MET, PASSWORD_RULE_UNMET } from "@/lib/auth/constants";
import { passwordChecks } from "@/lib/auth/password-rules";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import {
    AUTH_GUIDE,
    AUTH_REQUIREMENT,
    AUTH_REQUIREMENT_ICON,
    AUTH_REQUIREMENT_ICON_IN,
    AUTH_REQUIREMENT_ICON_TRAVEL,
    AUTH_REQUIREMENT_MET,
} from "@/lib/ui/auth-card";
import { cn } from "@/lib/utils/cn";

const STROKE = { met: 2.2, unmet: 1.6 } as const;

export function RegisterPasswordGuide({ value }: { value: string }) {
    const reduced = usePrefersReducedMotion();
    return (
        <ul aria-label={PASSWORD_GUIDE_LABEL} className={AUTH_GUIDE}>
            {passwordChecks(value).map(({ id, label, met }) => (
                <li key={id} className={cn(AUTH_REQUIREMENT, met && AUTH_REQUIREMENT_MET)}>
                    <HugeiconsIcon
                        key={met ? "met" : "unmet"}
                        icon={met ? Tick02Icon : CircleIcon}
                        strokeWidth={met ? STROKE.met : STROKE.unmet}
                        className={cn(AUTH_REQUIREMENT_ICON, met && AUTH_REQUIREMENT_ICON_IN, met && !reduced && AUTH_REQUIREMENT_ICON_TRAVEL)}
                        aria-hidden="true"
                    />
                    <span className="sr-only">{met ? PASSWORD_RULE_MET : PASSWORD_RULE_UNMET} </span>
                    <span>{label}</span>
                </li>
            ))}
        </ul>
    );
}
