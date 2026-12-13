import { MOTION_DURATION } from "@/lib/constants";
import type { UserRole, UserStatus } from "@/lib/types/users";
import { cn } from "@/lib/utils/cn";

export const DEVL_SPRING = { type: "spring", stiffness: 520, damping: 46, mass: 1 } as const;

export const DEVL_DRAWER_SPRING = { type: "spring", stiffness: 420, damping: 42 } as const;

export const DEVL_PRESS =
    "transition-[color,background-color,box-shadow,scale] duration-(--durations-fast) ease-(--timing-functions-out) active:scale-[0.97]";

export const DEVL_RING = "outline-none focus-visible:ring-2 focus-visible:ring-ring";

export const DEVL_HIT = "relative after:absolute after:-inset-3 after:content-['']";

export const DEVL_BAR_SURFACE =
    "rounded-full bg-primary text-primary-foreground shadow-(--shadows-devl-bar) dark:border dark:border-foreground/6 dark:bg-popover dark:text-popover-foreground";

export const DEVL_BAR_BUTTON = cn(
    "flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 outline-none hover:bg-text-inverse/12 focus-visible:ring-2 focus-visible:ring-text-inverse data-popup-open:bg-text-inverse/12 dark:data-popup-open:bg-wash-hover dark:focus-visible:ring-ring dark:hover:bg-wash-hover pointer-coarse:h-11",
    DEVL_PRESS,
);

export const DEVL_CARD = "overflow-hidden rounded-card border border-foreground/8 dark:border-foreground/6 bg-card";

export const DEVL_ROLE_PILL: Record<UserRole, string> = {
    ADMIN: "bg-primary-light text-primary-dark",
    USER: "bg-muted text-foreground/80",
};

export const DEVL_STATUS: Record<UserStatus, { dot: string; text: string }> = {
    ACTIVE: { dot: "bg-success", text: "text-foreground" },
    PENDING: { dot: "bg-info", text: "text-info" },
    SUSPENDED: { dot: "bg-error", text: "text-error" },
};

export const DEVL_AVATAR_SIZE = { 7: "size-7", 8: "size-8", 14: "size-14" } as const;

export const DEVL_CHIP = cn(
    "flex h-7 cursor-pointer items-center gap-1 rounded-full border border-foreground/8 dark:border-foreground/6 bg-background ps-2.5 pe-1.5 text-caption hover:bg-wash-hover dark:bg-input/32 pointer-coarse:h-11",
    DEVL_RING,
    DEVL_PRESS,
);

export const DEVL_STAT_BUTTON = cn(
    "flex min-w-0 cursor-pointer flex-col gap-2 p-3 text-left transition-colors duration-(--durations-fast) @xl:gap-2.5 @xl:px-4 @xl:py-3.5 [@media(hover:hover)]:hover:bg-wash-hover",
    DEVL_RING,
    "focus-visible:ring-inset",
);

export const DEVL_TAB = cn("relative flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2.5 font-medium pointer-coarse:h-11", DEVL_RING);

export const DEVL_TAB_PILL = "absolute inset-0 rounded-md bg-background shadow-(--shadows-devl-tab) dark:bg-foreground/8";

export const DEVL_SCRIM = "fixed inset-0 z-(--z-indices-modal) bg-overlay";

export const DEVL_PANEL_SHADOW = "shadow-(--shadows-devl-panel)";

export const DEVL_FIELD_BOX =
    "flex min-h-10 cursor-text items-center gap-1.5 rounded-lg border border-foreground/10 dark:border-foreground/8 bg-background p-1.5 shadow-(--shadows-devl-tab) transition-shadow has-focus-visible:border-ring has-focus-visible:ring-[3px] has-focus-visible:ring-ring/24 has-aria-invalid:border-error dark:bg-input/32";

export const DEVL_FIELD_INPUT = "h-7 min-w-0 flex-1 bg-transparent px-1 text-base outline-none placeholder:text-muted-foreground/72 pointer-coarse:text-lg";

export const DEVL_ROLE_CARD = cn(
    "relative flex cursor-pointer flex-col gap-1 rounded-xl border border-foreground/8 dark:border-foreground/6 p-3 text-left",
    DEVL_RING,
    DEVL_PRESS,
    "active:scale-[0.98]",
);

export const devlRowMotion = (reduce: boolean) => ({
    animate: { opacity: 1, y: 0 },
    exit: reduce ? { opacity: 0, transition: { duration: MOTION_DURATION.fast } } : { opacity: 0, x: -16, transition: { duration: MOTION_DURATION.fast } },
    initial: false as const,
    layout: reduce ? false : ("position" as const),
    transition: DEVL_SPRING,
});

export const devlBarMotion = (reduce: boolean) => ({
    animate: { y: 0, opacity: 1, scale: 1 },
    exit: { y: 8, opacity: 0, scale: 0.97, transition: { duration: MOTION_DURATION.fast } },
    initial: reduce ? { opacity: 0 } : { y: 16, opacity: 0, scale: 0.96 },
    transition: reduce ? { duration: MOTION_DURATION.fast } : DEVL_SPRING,
});

export const USERS_FRAME_OUTER = "@container mx-auto w-full max-w-page";

export const USERS_FRAME = "flex flex-col gap-5 px-4 pt-5 pb-28 @3xl:px-6 @3xl:pt-6";

export const USERS_SKELETON_ROWS = 8;
