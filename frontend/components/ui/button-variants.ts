import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";

const buttonBase = cn(
    "relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md font-medium whitespace-nowrap pointer-coarse:min-h-touch-min",
    "transition-[color,background-color,border-color,box-shadow,opacity] duration-(--durations-fast) ease-out",
    "data-disabled:pointer-events-none data-disabled:not-aria-busy:opacity-disabled aria-busy:pointer-events-none",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
    "aria-invalid:not-focus-visible:outline-2 aria-invalid:not-focus-visible:outline-offset-(--outline-offsets-focus) aria-invalid:not-focus-visible:outline-error aria-invalid:not-focus-visible:outline-solid",
    "[--btn-paint:var(--btn-bg,transparent)] hover:[--btn-paint:var(--btn-bg-hover,var(--btn-bg,transparent))] active:not-aria-[haspopup]:[--btn-paint:var(--btn-bg-active,var(--btn-bg-hover,var(--btn-bg,transparent)))] data-popup-open:[--btn-paint:var(--btn-bg-hover,var(--btn-bg,transparent))]",
    "hover:[--btn-wash:var(--btn-wash-hover,transparent)] active:not-aria-[haspopup]:[--btn-wash:var(--btn-wash-active,var(--btn-wash-hover,transparent))] data-popup-open:[--btn-wash:var(--btn-wash-hover,transparent)]",
);

const buttonPaint =
    "before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:border before:border-[color:var(--btn-border,transparent)] before:bg-[var(--btn-paint,transparent)] before:shadow-[inset_0_0_0_100vmax_var(--btn-wash,transparent)] before:transition-[background-color,border-color,box-shadow,scale] before:[transition-duration:var(--durations-fast),var(--durations-fast),var(--durations-fast),var(--durations-normal)] before:ease-out before:content-[''] motion-safe:active:not-aria-[haspopup]:before:scale-[0.98]";

const wash =
    "[--btn-wash-hover:var(--colors-wash-hover)] [--btn-wash-active:var(--colors-wash-active)]";

const buttonEmphasisClasses = {
    strong: "[--btn-border:var(--colors-border-light)]",
    soft: wash,
    quiet: wash,
    outline: cn(
        wash,
        "[--btn-bg:var(--colors-background)] [--btn-border:var(--colors-border-dark)] before:bg-clip-padding",
    ),
};

const buttonToneClasses = {
    accent: "",
    neutral: "",
    danger: "",
};

const buttonSizeClasses = {
    sm: "h-control-sm gap-1.5 px-3 text-label [&_svg:not([class*='size-'])]:size-icon-sm",
    md: "h-control-md gap-1.5 px-3.5 text-label [&_svg:not([class*='size-'])]:size-icon-md",
    lg: "h-control-lg gap-1.5 px-3.5 text-base [&_svg:not([class*='size-'])]:size-icon-md",
};

export const buttonVariants = cva(cn(buttonBase, buttonPaint), {
    variants: {
        emphasis: buttonEmphasisClasses,
        tone: buttonToneClasses,
        size: buttonSizeClasses,
        iconStart: { true: "" },
        iconEnd: { true: "" },
    },
    compoundVariants: [
        {
            emphasis: "strong",
            tone: "accent",
            className:
                "text-text-inverse [--btn-bg-hover:var(--colors-primary-dark)] [--btn-bg:var(--colors-primary)]",
        },
        {
            emphasis: "strong",
            tone: "neutral",
            className:
                "text-text-inverse [--btn-bg-hover:var(--colors-text-secondary)] [--btn-bg:var(--colors-text)]",
        },
        {
            emphasis: "strong",
            tone: "danger",
            className: cn("text-text-inverse [--btn-bg:var(--colors-error)]", wash),
        },
        {
            emphasis: "soft",
            tone: "accent",
            className: "text-primary-dark [--btn-bg:var(--colors-primary-light)]",
        },
        {
            emphasis: "soft",
            tone: "neutral",
            className: "text-text [--btn-bg:var(--colors-background-muted)]",
        },
        {
            emphasis: "soft",
            tone: "danger",
            className: "text-error [--btn-bg:var(--colors-error-light)]",
        },
        {
            emphasis: ["quiet", "outline"],
            tone: "accent",
            className: "text-primary-dark",
        },
        {
            emphasis: "quiet",
            tone: "neutral",
            className:
                "text-text-secondary hover:text-text data-popup-open:text-text",
        },
        { emphasis: "outline", tone: "neutral", className: "text-text" },
        {
            emphasis: ["quiet", "outline"],
            tone: "danger",
            className: "text-error",
        },
        { size: ["md", "lg"], iconStart: true, className: "ps-2.5" },
        { size: ["md", "lg"], iconEnd: true, className: "pe-2.5" },
        { size: "sm", iconStart: true, className: "ps-2" },
        { size: "sm", iconEnd: true, className: "pe-2" },
    ],
    defaultVariants: {
        emphasis: "strong",
        tone: "accent",
        size: "md",
    },
});

