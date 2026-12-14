import { MOTION_DURATION, MOTION_EASE } from "@/lib/constants";

export const NDEKO_SPRING = { type: "spring", bounce: 0, duration: 0.3 } as const;

export const NDEKO_INSTANT = { duration: 0 } as const;

export const NDEKO_ICON_STROKE = 1.75;

export const NDEKO_PANEL_TRANSITION = { duration: MOTION_DURATION.normal, ease: MOTION_EASE.out } as const;

export const NDEKO_FOCUS_RING = "focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring";

export const NDEKO_CONTROL = [
    "w-full min-w-0 rounded-ndeko-md border border-transparent bg-card text-lg text-foreground",
    "shadow-xs hairline-ring ring-foreground/12 outline-none",
    "transition-[color,box-shadow,border-color] duration-(--durations-fast)",
    "selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground/75 md:text-sm",
    "dark:bg-foreground/4 dark:ring-foreground/15",
    "focus-visible:border-foreground/30 focus-visible:ring-3 focus-visible:ring-ring dark:focus-visible:border-foreground/25 dark:focus-visible:ring-ring",
    "aria-invalid:border-destructive/60 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
    "data-invalid:border-destructive/60 data-invalid:ring-destructive/20 dark:data-invalid:ring-destructive/40",
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-disabled",
].join(" ");

export const NDEKO_CONTROL_SIZES = {
    sm: "h-7 px-2 text-caption md:text-caption pointer-coarse:h-touch-min",
    default: "h-8 px-2.5 pointer-coarse:h-touch-min",
    lg: "h-9 px-3 pointer-coarse:h-touch-min",
} as const;

export type NdekoControlSize = keyof typeof NDEKO_CONTROL_SIZES;

export const NDEKO_FILE_INPUT =
    "file:me-2 file:inline-flex file:h-full file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground";

export const NDEKO_SEARCH_INPUT = "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none";

export const NDEKO_LABEL =
    "flex select-none items-center gap-2 text-label text-foreground peer-disabled:cursor-not-allowed peer-disabled:opacity-disabled peer-data-disabled:cursor-not-allowed peer-data-disabled:opacity-disabled group-data-disabled:pointer-events-none group-data-disabled:opacity-disabled";

export const NDEKO_FIELD_ERROR =
    "text-error text-caption transition-[opacity,translate] duration-(--durations-normal) ease-(--timing-functions-out) data-ending-style:opacity-0 data-ending-style:duration-(--durations-fast) data-starting-style:-translate-y-0.5 data-starting-style:opacity-0";

export type NdekoButtonVariant = "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";

export type NdekoButtonSize = "sm" | "default" | "lg" | "icon-sm" | "icon" | "icon-lg";

export const NDEKO_BUTTON_VARIANT = {
    default: { variant: "default", shape: "round" },
    destructive: { variant: "destructive", shape: "round" },
    outline: { variant: "surface", shape: "round" },
    secondary: { variant: "secondary", shape: "round" },
    ghost: { variant: "ghost", shape: "square" },
    link: { variant: "link", shape: "square" },
} as const satisfies Record<NdekoButtonVariant, { variant: string; shape: "round" | "square" }>;

export const NDEKO_BUTTON_SIZE = {
    sm: "dense-sm",
    default: "dense",
    lg: "dense-lg",
    "icon-sm": "icon-dense-sm",
    icon: "icon-dense",
    "icon-lg": "icon-dense-lg",
} as const satisfies Record<NdekoButtonSize, string>;

export const NDEKO_ORB_TONE = {
    success: "var(--colors-success)",
    error: "var(--colors-error)",
    warning: "var(--colors-warning)",
    info: "var(--colors-info)",
    loading: "var(--colors-primary)",
    neutral: "var(--colors-text-muted)",
    brand: "var(--colors-primary)",
} as const;

export type NdekoOrbTone = keyof typeof NDEKO_ORB_TONE;

export const NDEKO_ORB_SIZE = {
    md: { bezel: "size-8 p-0.75 ndeko-orb-md", glyph: "[&_svg]:size-3.5" },
    sm: { bezel: "size-6 p-0.5 ndeko-orb-sm", glyph: "[&_svg]:size-3" },
} as const;

export const NDEKO_ORB_DISC = "flex size-full animate-orb-arrive items-center justify-center rounded-full ndeko-orb-disc";
