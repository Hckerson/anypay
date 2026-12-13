import { cva } from "class-variance-authority";

export const buttonVariants = cva(
    [
        "group relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center whitespace-nowrap border-solid font-medium outline-none",
        "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:pointer-events-none disabled:opacity-38 data-disabled:pointer-events-none data-disabled:opacity-38",
        "[&_svg:not([class*='size-'])]:size-(--icon) [&_svg]:pointer-events-none [&_svg]:shrink-0",
        "pointer-coarse:after:-translate-1/2 pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:min-h-touch-min pointer-coarse:after:min-w-touch-min",
    ],
    {
        defaultVariants: { variant: "default" },
        variants: {
            variant: {
                default: "bg-primary text-text-inverse data-[selected=false]:bg-background-muted data-[selected=false]:text-text",
                filled: "bg-primary text-text-inverse data-[selected=false]:bg-background-muted data-[selected=false]:text-text",
                secondary: "bg-secondary text-secondary-foreground data-[selected=false]:bg-muted",
                tonal: "bg-secondary text-secondary-foreground data-[selected=false]:bg-muted",
                elevated: "bg-elevated text-primary shadow-level-1 hover:shadow-level-2 active:shadow-level-1 disabled:shadow-none data-disabled:shadow-none data-[selected=true]:bg-primary data-[selected=true]:text-text-inverse",
                outline: "border border-border text-text data-[size=icon-xl]:border-2 data-[size=xl]:border-2 data-[selected=true]:border-transparent data-[selected=true]:bg-secondary data-[selected=true]:text-secondary-foreground",
                ghost: "text-text",
                text: "text-text",
                link: "text-primary underline-offset-4 hover:underline",
                destructive: "bg-error text-text-inverse",
                "destructive-outline": "border border-error/40 text-error data-[size=icon-xl]:border-2 data-[size=xl]:border-2",
            },
        },
    },
);

export type MorphShape = "round" | "square";

export const morphClasses = cva(
    "[font-variation-settings:'GRAD'_0] motion-safe:transition-[border-radius,box-shadow] motion-safe:duration-(--durations-normal) motion-safe:ease-(--timing-functions-spring)",
    {
        defaultVariants: { press: true, radius: "full" },
        variants: {
            press: { false: "", true: "active:rounded-(--r-pressed) active:[font-variation-settings:'GRAD'_-50] active:duration-(--durations-fast)" },
            radius: { full: "rounded-(--r-full)", square: "rounded-(--r-square)" },
        },
    },
);

export const morphRadius = (shape: MorphShape, selected?: boolean, enabled = true): "full" | "square" =>
    (shape === "round") !== (enabled && selected === true) ? "full" : "square";

const radii = {
    xs: "[--r-full:--spacing(4)] [--r-pressed:--spacing(1.5)] [--r-square:--spacing(2)]",
    sm: "[--r-full:--spacing(4.5)] [--r-pressed:--spacing(1.5)] [--r-square:--spacing(2.5)]",
    md: "[--r-full:--spacing(5)] [--r-pressed:--spacing(2)] [--r-square:--spacing(3)]",
    lg: "[--r-full:--spacing(6)] [--r-pressed:--spacing(2.5)] [--r-square:--spacing(3.5)]",
    xl: "[--r-full:--spacing(7)] [--r-pressed:--spacing(3)] [--r-square:--spacing(4)]",
};

export const tautSize = cva("", {
    defaultVariants: { size: "default" },
    variants: {
        size: {
            xs: `h-8 gap-1.5 px-3 text-xs [--icon:var(--sizes-icon-sm)] ${radii.xs}`,
            sm: `h-9 gap-2 px-3.5 text-base [--icon:var(--sizes-icon-sm)] ${radii.sm}`,
            default: `h-10 gap-2 px-4 text-base [--icon:1.125rem] ${radii.md}`,
            md: `h-10 gap-2 px-4 text-base [--icon:1.125rem] ${radii.md}`,
            lg: `h-12 gap-2.5 px-5 text-lg [--icon:var(--sizes-icon-md)] ${radii.lg}`,
            xl: `h-14 gap-3 px-6 text-lg [--icon:var(--sizes-icon-lg)] ${radii.xl}`,
            "icon-xs": `h-8 w-(--iw) px-0 [--icon:var(--sizes-icon-sm)] [--iw-narrow:1.75rem] [--iw-wide:2.5rem] [--iw:2rem] ${radii.xs}`,
            "icon-sm": `h-9 w-(--iw) px-0 [--icon:var(--sizes-icon-sm)] [--iw-narrow:2rem] [--iw-wide:2.75rem] [--iw:2.25rem] ${radii.sm}`,
            icon: `h-10 w-(--iw) px-0 [--icon:1.125rem] [--iw-narrow:2rem] [--iw-wide:3.25rem] [--iw:2.5rem] ${radii.md}`,
            "icon-md": `h-10 w-(--iw) px-0 [--icon:1.125rem] [--iw-narrow:2rem] [--iw-wide:3.25rem] [--iw:2.5rem] ${radii.md}`,
            "icon-lg": `h-12 w-(--iw) px-0 [--icon:var(--sizes-icon-md)] [--iw-narrow:2.5rem] [--iw-wide:4rem] [--iw:3rem] ${radii.lg}`,
            "icon-xl": `h-14 w-(--iw) px-0 [--icon:var(--sizes-icon-lg)] [--iw-narrow:3rem] [--iw-wide:5rem] [--iw:3.5rem] ${radii.xl}`,
        },
        width: { narrow: "w-(--iw-narrow)", wide: "w-(--iw-wide)" },
    },
});
