import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { LOADING_LABEL } from "@/lib/site/constants";
import { cn } from "@/lib/utils/cn";

export const spinnerVariants = cva("spinner-orbit inline-block shrink-0 rounded-full align-middle text-current", {
    defaultVariants: { size: "default" },
    variants: {
        size: { xs: "size-4", sm: "size-6", default: "size-8", lg: "size-10", xl: "size-12" },
    },
});

export type SpinnerProps = Omit<ComponentProps<"svg">, "children"> & VariantProps<typeof spinnerVariants>;

export function Spinner({ className, size = "default", "aria-label": ariaLabel = LOADING_LABEL, ...props }: SpinnerProps) {
    return (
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
            <circle className="opacity-20" cx="50" cy="50" r="44" stroke="currentColor" strokeWidth="12" />
            <rect className="spinner-pull origin-center fill-current forced-color-adjust-none" height="12" rx="6" />
        </svg>
    );
}
