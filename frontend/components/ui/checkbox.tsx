"use client";

import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckIcon, MinusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type * as React from "react";
import { cn } from "@/lib/utils/cn";

const checkIcon = CheckIcon.map(([tag, attrs]) => [tag, { ...attrs, pathLength: 1 }]) as typeof CheckIcon;

const minusIcon = MinusSignIcon.map(([tag, attrs]) => [tag, { ...attrs, pathLength: 1 }]) as typeof MinusSignIcon;

const markBase =
    "scale-90 opacity-0 ease-(--timing-functions-out) transition-[opacity,filter,transform,scale] duration-(--durations-normal) in-data-starting-style:scale-90 in-data-starting-style:opacity-0 motion-reduce:transition-none";

const checkClasses = cn(
    markBase,
    "not-in-data-indeterminate:scale-100 not-in-data-indeterminate:opacity-100 in-data-indeterminate:blur-[2px]",
    "[&_path]:ease-(--timing-functions-out) [&_path]:transition-[stroke-dashoffset] [&_path]:duration-(--durations-normal) [&_path]:[stroke-dasharray:1]",
    "not-in-data-indeterminate:[&_path]:delay-15 not-in-data-indeterminate:[&_path]:[stroke-dashoffset:0]",
    "in-data-indeterminate:[&_path]:[stroke-dashoffset:1] in-data-starting-style:[&_path]:[stroke-dashoffset:1]",
    "motion-reduce:[&_path]:transition-none",
);

const minusClasses = cn(
    markBase,
    "in-data-indeterminate:scale-100 in-data-indeterminate:opacity-100 not-in-data-indeterminate:blur-[2px]",
    "[&_path]:ease-(--timing-functions-out) [&_path]:transition-[stroke-dashoffset] [&_path]:duration-(--durations-normal) [&_path]:[stroke-dasharray:1]",
    "not-in-data-indeterminate:[&_path]:[stroke-dashoffset:1] in-data-starting-style:[&_path]:[stroke-dashoffset:1]",
    "in-data-indeterminate:[&_path]:delay-15 in-data-indeterminate:[&_path]:[stroke-dashoffset:0]",
    "motion-reduce:[&_path]:transition-none",
);

const checkboxColors = {
    neutral: "[--checkbox-fill:var(--colors-emphasis)] [--checkbox-mark:var(--colors-emphasis-foreground)]",
    primary: "[--checkbox-fill:var(--colors-primary)] [--checkbox-mark:var(--colors-text-inverse)]",
};

type CheckboxProps = React.ComponentProps<typeof BaseCheckbox.Root> & {
    color?: "neutral" | "primary";
};

function Checkbox({ className, color = "neutral", ...props }: CheckboxProps) {
    return (
        <BaseCheckbox.Root
            data-slot="checkbox"
            data-color={color}
            className={cn(
                checkboxColors[color],
                "peer relative flex aspect-square size-4.5 shrink-0 items-center justify-center rounded-md text-(--checkbox-mark) sm:not-pointer-coarse:size-4",
                "focus-visible:outline-focus outline-0 -outline-offset-1 outline-transparent outline-solid focus-visible:outline-2 focus-visible:-outline-offset-1",
                "ease-(--timing-functions-out) transition-[outline-width,outline-color] duration-(--durations-fast) motion-reduce:transition-none",
                "aria-invalid:outline-error aria-invalid:text-error aria-invalid:outline-2 aria-invalid:-outline-offset-1 aria-invalid:outline-solid",
                "data-disabled:cursor-not-allowed data-disabled:opacity-disabled",
                "bg-white shadow-[inset_0_0_0_2px_var(--colors-border-dark)] not-data-disabled:hover:shadow-[inset_0_0_0_2px_var(--colors-text-muted)] dark:bg-transparent",
                "forced-colors:border forced-colors:border-[CanvasText]",
                "before:absolute before:inset-0 before:rounded-md before:bg-(--checkbox-fill) before:content-['']",
                "before:origin-center before:scale-80 before:transform-gpu before:opacity-0 before:will-change-transform",
                "before:ease-(--timing-functions-out) before:transition-[transform,opacity,scale] before:duration-(--durations-normal) motion-reduce:before:transition-none",
                "data-checked:before:scale-100 data-checked:before:opacity-100",
                "data-indeterminate:before:scale-100 data-indeterminate:before:opacity-100",
                "pointer-coarse:after:absolute pointer-coarse:after:content-['']",
                "pointer-coarse:after:inset-[min(0px,calc(50%-var(--sizes-touch-min)/2))]",
                className,
            )}
            {...props}
        >
            <BaseCheckbox.Indicator
                data-slot="checkbox-indicator"
                className="grid place-items-center ease-(--timing-functions-out) transition-opacity duration-(--durations-normal) *:col-start-1 *:row-start-1 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none"
            >
                <HugeiconsIcon icon={checkIcon} strokeWidth={2.5} className={cn("size-3.5", checkClasses)} />
                <HugeiconsIcon icon={minusIcon} strokeWidth={2.5} className={cn("size-3.5", minusClasses)} />
            </BaseCheckbox.Indicator>
        </BaseCheckbox.Root>
    );
}

export { Checkbox };
