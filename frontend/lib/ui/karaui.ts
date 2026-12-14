import { MOTION_DURATION, MOTION_EASE } from "@/lib/constants";

export const KARAUI_EASE_OUT = MOTION_EASE.out;

export const KARAUI_SPRING_PRESS = { type: "spring", stiffness: 500, damping: 30, mass: 0.6 } as const;

export const KARAUI_SPRING_SWAP = { type: "spring", stiffness: 460, damping: 30, mass: 0.55 } as const;

export const KARAUI_SPRING_PANEL = { type: "spring", stiffness: 420, damping: 40, mass: 0.5 } as const;

export const KARAUI_SPRING_LAYOUT = { type: "spring", stiffness: 360, damping: 32, mass: 0.6 } as const;

export const KARAUI_SPRING_MOUSE = { stiffness: 200, damping: 15, mass: 0.3 } as const;

export const KARAUI_FADE = {
    fast: { duration: MOTION_DURATION.fast },
    normal: { duration: MOTION_DURATION.normal },
    leave: { duration: MOTION_DURATION.fast, ease: KARAUI_EASE_OUT },
    instant: { duration: 0 },
} as const;

export const KARAUI_PRESS_SCALE = 0.93;

export const KARAUI_HOVER_SCALE = 1.02;

export const KARAUI_RIPPLE_S = 1.6;

export const KARAUI_PULSE_S = 1.6;

export const KARAUI_TOUCH_TARGET =
    "pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:size-[max(100%,2.75rem)] pointer-coarse:after:-translate-x-1/2 pointer-coarse:after:-translate-y-1/2 pointer-coarse:after:content-['']";

export type KarauiButtonVariant = "primary" | "secondary" | "ghost" | "outline";

export type KarauiButtonSize = "sm" | "md" | "lg" | "icon";

export type KarauiButtonState = "idle" | "loading" | "success" | "error";

export const KARAUI_BUTTON_BASE =
    "relative inline-flex items-center justify-center font-medium select-none transition-colors disabled:pointer-events-none disabled:opacity-disabled";

export const KARAUI_BUTTON_VARIANT: Record<KarauiButtonVariant, string> = {
    primary: "bg-primary text-primary-foreground hover:bg-primary/90",
    secondary: "border border-border bg-card text-foreground hover:border-border",
    ghost: "text-muted-foreground hover:text-foreground hover:bg-primary/5",
    outline: "border border-border bg-transparent text-foreground hover:bg-primary/5",
};

export const KARAUI_BUTTON_SIZE: Record<KarauiButtonSize, string> = {
    sm: "h-control-sm px-3 text-xs gap-1.5 rounded-full",
    md: "h-control-md px-5 text-base gap-2 rounded-full",
    lg: "h-control-lg px-6 text-lg gap-2 rounded-full",
    icon: "size-control-sm rounded-lg",
};

export const KARAUI_ICON = "size-3.5";

export const KARAUI_ROLL_BLUR = "blur(6px)";

export const KARAUI_CASCADE_STAGGER = 0.025;
