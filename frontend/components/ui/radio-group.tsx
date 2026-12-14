import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import type * as React from "react";
import { cn } from "@/lib/utils/cn";

const radioColors = {
    neutral: "[--radio-fill:var(--colors-emphasis)] [--radio-dot:var(--colors-emphasis-foreground)]",
    primary: "[--radio-fill:var(--colors-primary)] [--radio-dot:var(--colors-text-inverse)]",
};

type RadioGroupProps = React.ComponentProps<typeof BaseRadioGroup>;

type RadioGroupItemProps = React.ComponentProps<typeof Radio.Root> & {
    color?: "neutral" | "primary";
};

function RadioGroup({ className, ...props }: RadioGroupProps) {
    return <BaseRadioGroup data-slot="radio-group" className={cn("grid gap-3", className)} {...props} />;
}

function RadioGroupItem({ className, color = "neutral", ...props }: RadioGroupItemProps) {
    return (
        <Radio.Root
            data-slot="radio-group-item"
            data-color={color}
            className={cn(
                radioColors[color],
                "group relative inline-flex size-4 shrink-0 items-center justify-center rounded-full",
                "focus-visible:outline-focus outline-0 -outline-offset-1 outline-transparent outline-solid focus-visible:outline-2 focus-visible:-outline-offset-1",
                "ease-(--timing-functions-out) transition-[outline-width,outline-color] duration-(--durations-fast)",
                "data-disabled:cursor-not-allowed data-disabled:opacity-60",
                "aria-invalid:outline-error aria-invalid:outline-2 aria-invalid:-outline-offset-1 aria-invalid:outline-solid",
                "bg-white shadow-[inset_0_0_0_2px_var(--colors-border-dark)] not-data-disabled:hover:shadow-[inset_0_0_0_2px_var(--colors-text-muted)] dark:bg-transparent",
                "forced-colors:border forced-colors:border-[CanvasText]",
                "pointer-coarse:after:absolute pointer-coarse:after:content-['']",
                "pointer-coarse:after:inset-[min(0px,calc(50%-var(--sizes-touch-min)/2))]",
                className,
            )}
            {...props}
        >
            <Radio.Indicator
                className={cn(
                    "absolute inset-0 z-1 flex items-center justify-center rounded-full bg-(--radio-fill) before:bg-(--radio-dot)",
                    "ease-(--timing-functions-out) transition-opacity duration-(--durations-fast)",
                    "data-starting-style:opacity-0",
                    "data-ending-style:opacity-0",
                    "before:size-full before:origin-center before:scale-50 before:rounded-full before:content-['']",
                    "before:ease-(--timing-functions-out) before:transition-[scale] before:duration-(--durations-normal)",
                    "data-starting-style:before:scale-100",
                    "data-ending-style:before:scale-100",
                    "forced-colors:before:bg-[CanvasText] forced-colors:before:[forced-color-adjust:none]",
                )}
            />
        </Radio.Root>
    );
}

export { RadioGroup, RadioGroupItem };
