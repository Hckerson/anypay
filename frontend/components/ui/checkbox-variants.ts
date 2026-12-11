import { cva } from "class-variance-authority";

export const checkboxTone = cva("", {
    variants: {
        tone: {
            accent: "[--checkbox-color:var(--colors-accent)]",
            success: "[--checkbox-color:var(--colors-success)]",
            info: "[--checkbox-color:var(--colors-info)]",
            error: "[--checkbox-color:var(--colors-error)]",
        },
    },
    defaultVariants: { tone: "accent" },
});

export const checkboxRoot = cva(
    [
        "group/checkbox relative inline-flex shrink-0 cursor-pointer items-center justify-center border",
        "border-border-dark bg-background-alt shadow-sm",
        "transition-[background-color,border-color,box-shadow] duration-(--durations-fast) motion-reduce:transition-none",
        "hover:not-data-disabled:not-data-checked:not-data-indeterminate:border-text-muted",
        "active:not-data-disabled:not-data-checked:not-data-indeterminate:bg-wash-active",
        "data-checked:border-(--checkbox-color) data-checked:bg-(--checkbox-color)",
        "data-indeterminate:border-(--checkbox-color) data-indeterminate:bg-(--checkbox-color)",
        "active:not-data-disabled:data-checked:shadow-none active:not-data-disabled:data-indeterminate:shadow-none",
        "aria-invalid:border-error data-invalid:border-error",
        "data-disabled:cursor-not-allowed data-disabled:opacity-disabled",
        "after:absolute after:-inset-[calc((var(--sizes-touch-min)-100%)/2)] after:content-['']",
    ],
    {
        variants: {
            size: {
                sm: "size-3.5 rounded-xs",
                md: "size-icon-sm rounded-xs",
                lg: "size-icon-md rounded-sm",
            },
        },
        defaultVariants: { size: "md" },
    },
);

export const checkboxParts = {
    indicator:
        "pointer-events-none absolute inset-0 flex items-center justify-center text-text-inverse",
    tick: [
        "absolute size-[85%]",
        "scale-50 opacity-0 transition-[opacity,scale] duration-(--durations-normal) ease-spring",
        "group-data-checked/checkbox:scale-100 group-data-checked/checkbox:opacity-100 motion-reduce:transition-none",
    ].join(" "),
    dash: [
        "absolute size-[85%]",
        "scale-x-0 opacity-0 transition-[opacity,scale] duration-(--durations-fast) ease-out",
        "group-data-indeterminate/checkbox:scale-x-100 group-data-indeterminate/checkbox:opacity-100 motion-reduce:transition-none",
    ].join(" "),
    group: "flex flex-col gap-(--gaps-md)",
} as const;
