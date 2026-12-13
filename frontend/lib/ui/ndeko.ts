import { cva } from "class-variance-authority";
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

const PRIMARY =
    "bg-primary text-primary-foreground hover:bg-primary/90 shadow-button hairline-ring ring-ndeko-primary-ring";

const DESTRUCTIVE = "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-button hairline-ring ring-ndeko-error-ring";

const OUTLINE = [
    "bg-card text-foreground shadow-xs hairline-ring ring-foreground/12",
    "hover:bg-foreground/3 data-popup-open:bg-foreground/4 aria-expanded:bg-foreground/4",
    "dark:bg-foreground/4 dark:ring-foreground/15 dark:hover:bg-foreground/7 dark:data-popup-open:bg-foreground/8 dark:aria-expanded:bg-foreground/8 dark:focus-visible:ring-ring",
].join(" ");

const GHOST = "rounded-ndeko-md hover:bg-foreground/5 hover:text-foreground data-popup-open:bg-foreground/5 aria-expanded:bg-foreground/5";

export const ndekoButtonVariants = cva(
    [
        "group/button relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium",
        "outline-none transition-[color,background-color,box-shadow,scale] duration-(--durations-fast) ease-(--timing-functions-out)",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "active:not-aria-[haspopup]:scale-97",
        "disabled:pointer-events-none disabled:opacity-disabled data-disabled:pointer-events-none data-disabled:opacity-disabled",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    ].join(" "),
    {
        variants: {
            variant: {
                default: PRIMARY,
                destructive: DESTRUCTIVE,
                outline: OUTLINE,
                secondary: "bg-foreground/6 text-foreground hover:bg-foreground/9",
                ghost: GHOST,
                link: "rounded-ndeko-md text-primary underline-offset-4 hover:underline",
            },
            size: {
                sm: "h-7 px-2.5 text-caption pointer-coarse:h-touch-min",
                default: "h-8 px-3.5 text-sm pointer-coarse:h-touch-min",
                lg: "h-9 px-4 text-sm pointer-coarse:h-touch-min",
                "icon-sm": "size-7 pointer-coarse:size-touch-min",
                icon: "size-8 pointer-coarse:size-touch-min",
                "icon-lg": "size-9 pointer-coarse:size-touch-min",
            },
        },
        defaultVariants: { variant: "default", size: "default" },
    },
);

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
