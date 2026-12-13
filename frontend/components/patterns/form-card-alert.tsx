"use client";

import type { ReactNode } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { AUTH_ERROR, AUTH_ERROR_TRAVEL } from "@/lib/ui/auth-card";
import { cn } from "@/lib/utils/cn";

type FormCardAlertProps = { id: string; message: string; children?: ReactNode };

export function FormCardAlert({ id, message, children }: FormCardAlertProps) {
    const reduced = usePrefersReducedMotion();
    if (!message) return null;
    return (
        <div key={message} id={id} role="alert" className={cn(AUTH_ERROR, !reduced && AUTH_ERROR_TRAVEL)}>
            {message} {children}
        </div>
    );
}
