import { cva } from "class-variance-authority";

export const ALERT_TONE = {
    neutral: {
        ink: "text-text-muted",
        dot: "before:bg-text-muted",
        disc: "bg-background-muted",
        surface: "border-border bg-background-muted",
    },
    info: {
        ink: "text-info",
        dot: "before:bg-info",
        disc: "bg-info-light",
        surface: "border-info/30 bg-info-light",
    },
    success: {
        ink: "text-success",
        dot: "before:bg-success",
        disc: "bg-success-light",
        surface: "border-success/30 bg-success-light",
    },
    warning: {
        ink: "text-warning",
        dot: "before:bg-warning",
        disc: "bg-warning-light",
        surface: "border-warning/30 bg-warning-light",
    },
    error: {
        ink: "text-error",
        dot: "before:bg-error",
        disc: "bg-error-light",
        surface: "border-error/30 bg-error-light",
    },
} as const;

export const ALERT_URGENT_TONES = ["error", "warning"] as const;

export const alertFold =
    "grid transition-[grid-template-rows,opacity] duration-(--durations-slow) ease-out motion-reduce:transition-none";

export const alertFoldState = {
    open: "grid-rows-[1fr] opacity-100",
    closed: "grid-rows-[0fr] opacity-0",
} as const;

export const alertClip = "min-h-0 overflow-hidden";

export const alertTray = "flex flex-col overflow-hidden rounded-lg border";

const byVariant = (
    base: string,
    variant: { default: string; plain: string; banner: string },
) =>
    cva(base, {
        variants: { variant },
        defaultVariants: { variant: "default" },
    });

export const alertBody = byVariant(
    "grid grid-cols-[auto_minmax(0,1fr)_auto] items-start text-sm",
    {
        default:
            "rounded-[calc(var(--radius-lg)-1px)] bg-card p-(--paddings-md) text-card-foreground shadow-sm",
        plain: "rounded-lg border p-(--paddings-md) text-text",
        banner: "flex flex-wrap items-center gap-x-(--gaps-md) gap-y-(--gaps-xs) border-b px-(--paddings-md) py-(--paddings-sm) text-text",
    },
);

export const alertIcon = byVariant(
    "col-start-1 row-span-3 row-start-1 me-(--gaps-md) flex shrink-0 items-center justify-center [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon-md",
    {
        default: "size-8 rounded-full",
        plain: "h-5",
        banner: "me-0",
    },
);

export const alertTitle = byVariant("col-start-2 leading-5 font-medium text-text", {
    default: "pt-1.5",
    plain: "",
    banner: "min-w-0 flex-1 basis-40 group-has-[[data-slot=alert-description]]/alert:flex-none",
});

export const alertDescription = byVariant(
    "col-start-2 text-text-secondary [&_a]:font-medium [&_a]:text-text [&_a]:underline [&_a]:underline-offset-4 [[data-slot=alert-title]~&]:mt-0.5",
    {
        default: "pt-1.5 [[data-slot=alert-title]~&]:pt-0",
        plain: "",
        banner: "min-w-0 flex-1 basis-48",
    },
);

export const alertActions = byVariant(
    "flex flex-wrap items-center gap-(--gaps-sm)",
    {
        default: "justify-end p-(--paddings-sm)",
        plain: "col-start-2 mt-(--gaps-md)",
        banner: "ms-auto",
    },
);

export const alertClose = byVariant(
    "col-start-3 row-start-1 ms-(--gaps-sm) aspect-square rounded-full px-0 pointer-coarse:min-h-touch-min pointer-coarse:min-w-touch-min",
    {
        default: "-me-1",
        plain: "-me-1 -mt-1",
        banner: "-me-1.5",
    },
);

export const alertDetails = {
    root: "col-start-2 mt-(--gaps-sm) flex flex-col",
    toggle: [
        "relative inline-flex w-fit cursor-pointer items-center gap-(--gaps-xs) rounded-md font-medium text-text",
        "transition-colors duration-(--durations-fast) ease-out hover:text-text-secondary active:text-text-muted motion-reduce:transition-none",
        "after:absolute after:inset-x-0 after:-inset-y-[calc((var(--sizes-touch-min)-100%)/2)] after:content-['']",
    ].join(" "),
    chevron:
        "size-icon-sm transition-transform duration-(--durations-normal) ease-out motion-reduce:transition-none",
    list: "flex flex-col gap-1.5 pt-(--paddings-sm)",
    item: "relative ps-4 text-text-secondary before:absolute before:start-1 before:top-[0.5lh] before:size-1.5 before:-translate-y-1/2 before:rounded-full before:content-['']",
} as const;
