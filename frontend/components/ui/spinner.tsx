import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactElement } from "react";
import { cn } from "@/lib/utils/cn";

const SPINNER_STYLE_ID = "anypay-spinner";

const styles = `
@property --taut {
  syntax: "<angle>";
  inherits: false;
  initial-value: 0deg;
}
@keyframes taut-pull {
  50% { --taut: 80deg; rotate: 130deg; }
  to { rotate: 360deg; }
}
[data-slot="spinner"] {
  --spinner-turn: 5s;
  --spinner-pull: 1.5s;
}
`;

export const spinnerVariants = cva(
    "inline-block shrink-0 animate-[spin_var(--spinner-turn)_var(--timing-functions-linear)_infinite] rounded-full align-middle text-current motion-reduce:animate-none",
    {
        defaultVariants: {
            size: "md",
        },
        variants: {
            size: {
                sm: "size-icon-sm",
                md: "size-icon-md",
                lg: "size-icon-lg",
            },
        },
    },
);

export interface SpinnerProps
    extends
        Omit<ComponentProps<"svg">, "children">,
        VariantProps<typeof spinnerVariants> {}

export function Spinner({
    className,
    size = "md",
    "aria-label": ariaLabel = "Loading",
    ...props
}: SpinnerProps): ReactElement {
    return (
        <>
            <style href={SPINNER_STYLE_ID} precedence="default">
                {styles}
            </style>
            <svg
                aria-label={ariaLabel}
                className={cn(spinnerVariants({ size }), className)}
                data-size={size}
                data-slot="spinner"
                fill="none"
                height={32}
                role="status"
                viewBox="0 0 100 100"
                width={32}
                {...props}
            >
                <circle
                    className="opacity-20"
                    cx="50"
                    cy="50"
                    r="44"
                    stroke="currentColor"
                    strokeWidth="12"
                />
                <rect
                    className="origin-center animate-[taut-pull_var(--spinner-pull)_var(--timing-functions-in-out)_infinite] fill-current forced-color-adjust-none [width:calc(88%*sin(var(--taut))+12%)] [x:calc(44%*(1-sin(var(--taut))))] [y:calc(44%*(1-cos(var(--taut))))] motion-reduce:animate-none motion-reduce:[--taut:60deg]"
                    height="12"
                    rx="6"
                />
            </svg>
        </>
    );
}
