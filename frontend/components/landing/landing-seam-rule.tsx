import type { CSSProperties } from "react";
import { cn } from "@/lib/utils/cn";

type LandingSeamRuleProps = {
    className?: string;
    step?: number;
};

export function LandingSeamRule({ className, step = 0 }: LandingSeamRuleProps) {
    return (
        <span
            aria-hidden
            className={cn("relative block h-0.5 w-full", className)}
            style={{ "--seam-step": step } as CSSProperties}
        >
            <span className="seam-dashes absolute inset-0 rounded-full" />
            <span className="seam-join-x absolute inset-0 rounded-full" />
        </span>
    );
}
