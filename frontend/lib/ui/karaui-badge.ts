import type { StatusTone } from "@/lib/bill/constants";

export type KarauiBadgeVariant = "default" | "secondary" | "outline" | "destructive" | "success" | "warning" | "info";

export type KarauiBadgeSize = "sm" | "md" | "lg";

export type KarauiBadgeTone = "soft" | "solid";

type StatusVariant = "destructive" | "success" | "warning" | "info";

const BASE: Record<"default" | "secondary" | "outline", string> = {
    default: "border-transparent bg-primary text-primary-foreground",
    secondary: "border-transparent bg-foreground/7 text-foreground",
    outline: "border-border-dark bg-transparent text-foreground",
};

const SOFT: Record<StatusVariant, string> = {
    destructive: "border-error/30 bg-error-light text-error",
    success: "border-success/32 bg-success-light text-success",
    warning: "border-warning/40 bg-warning-light text-warning",
    info: "border-info/30 bg-info-light text-info",
};

const SOLID: Record<StatusVariant, string> = {
    destructive: "border-transparent bg-error text-text-inverse",
    success: "border-transparent bg-success text-text-inverse",
    warning: "border-transparent bg-warning text-text-inverse",
    info: "border-transparent bg-info text-text-inverse",
};

export const KARAUI_BADGE_SIZE: Record<KarauiBadgeSize, string> = {
    sm: "h-5 gap-1 px-1.5 text-micro tracking-normal [&_svg]:size-3",
    md: "h-6 gap-1.5 px-2 text-xs [&_svg]:size-3.5",
    lg: "h-7 gap-1.5 px-2.5 text-sm [&_svg]:size-3.5",
};

export const KARAUI_COUNT_SIZE: Record<KarauiBadgeSize, string> = {
    sm: "h-4 min-w-4 px-1 text-micro tracking-normal",
    md: "h-5 min-w-5 px-1.5 text-micro tracking-normal",
    lg: "h-6 min-w-6 px-1.5 text-xs",
};

export const KARAUI_BADGE_ROOT =
    "inline-flex shrink-0 select-none items-center whitespace-nowrap rounded-full border font-medium leading-none";

export const KARAUI_BADGE_REMOVE =
    "inline-flex shrink-0 items-center justify-center rounded-full opacity-70 transition-[opacity,background-color] hover:bg-current/15 hover:opacity-100 focus-visible:opacity-100";

export const karauiBadgeVariant = (variant: KarauiBadgeVariant, tone: KarauiBadgeTone) => {
    if (variant === "default" || variant === "secondary" || variant === "outline") return BASE[variant];
    return tone === "solid" ? SOLID[variant] : SOFT[variant];
};

export const KARAUI_TONE_VARIANT: Record<StatusTone, KarauiBadgeVariant> = {
    neutral: "secondary",
    info: "info",
    success: "success",
    warning: "warning",
    error: "destructive",
};

export const KARAUI_COUNT_MAX = 99;

const removeButtonOf = (element: Element | null) => element?.querySelector<HTMLElement>("[data-badge-remove]") ?? null;

export function neighbourRemoveButton(node: HTMLElement | null) {
    if (!node) return null;
    let next = node.nextElementSibling;
    while (next && !removeButtonOf(next)) next = next.nextElementSibling;
    if (next) return removeButtonOf(next);
    let previous = node.previousElementSibling;
    while (previous && !removeButtonOf(previous)) previous = previous.previousElementSibling;
    return previous ? removeButtonOf(previous) : null;
}
