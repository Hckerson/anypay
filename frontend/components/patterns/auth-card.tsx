"use client";

import type { ComponentProps, ReactNode } from "react";
import { Separator } from "@/components/ui/separator";
import { AuthCardContext, useAuthCard } from "@/lib/auth/auth-card-context";
import type { AuthCardStatus, AuthCardVariant } from "@/lib/types/auth";
import {
    AUTH_CARD,
    AUTH_CARD_PADDING,
    AUTH_DIVIDER,
    AUTH_DIVIDER_RULE,
    AUTH_DIVIDER_RULE_SPLIT,
    AUTH_DIVIDER_SPLIT,
    AUTH_FIELDS,
    AUTH_FOOTER,
    AUTH_OPTIONS,
    authCardChrome,
} from "@/lib/ui/auth-card";
import { cn } from "@/lib/utils/cn";

type AuthCardProps = Omit<ComponentProps<"form">, "className"> & {
    variant: AuthCardVariant;
    status: AuthCardStatus;
};

export function AuthCard({ variant, status, children, ...props }: AuthCardProps) {
    const submitting = status === "submitting";
    const value = { variant, status, submitting, chrome: authCardChrome(variant) };
    return (
        <AuthCardContext.Provider value={value}>
            <form
                data-variant={variant}
                aria-busy={submitting || undefined}
                className={cn(AUTH_CARD, AUTH_CARD_PADDING[variant])}
                {...props}
            >
                {children}
            </form>
        </AuthCardContext.Provider>
    );
}

export function AuthCardBody({ children }: { children: ReactNode }) {
    const { chrome } = useAuthCard();
    return <div className={chrome.body}>{children}</div>;
}

export function AuthCardFields({ children }: { children: ReactNode }) {
    const { chrome } = useAuthCard();
    return <div className={cn(AUTH_FIELDS, chrome.groupGap)}>{children}</div>;
}

export function AuthCardDivider({ label, splitLabel }: { label: string; splitLabel: string }) {
    const { variant } = useAuthCard();
    const split = variant === "split";
    const rule = cn(AUTH_DIVIDER_RULE, split && AUTH_DIVIDER_RULE_SPLIT);
    return (
        <div className={cn(AUTH_DIVIDER, split && AUTH_DIVIDER_SPLIT)}>
            <Separator className={rule} aria-hidden="true" />
            <span className="shrink-0">{split ? splitLabel : label}</span>
            <Separator className={rule} aria-hidden="true" />
        </div>
    );
}

export function AuthCardOptions({ children }: { children: ReactNode }) {
    return <div className={AUTH_OPTIONS}>{children}</div>;
}

export function AuthCardFooter({ children }: { children: ReactNode }) {
    const { chrome } = useAuthCard();
    return <footer className={cn(AUTH_FOOTER, chrome.footer)}>{children}</footer>;
}
