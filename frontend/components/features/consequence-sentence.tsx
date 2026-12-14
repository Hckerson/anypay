import type { ReactNode } from "react";
import type { FieldValidationState } from "@/lib/types";
import { CONSEQUENCE_TONE } from "@/lib/ui/split-allocator";
import { cn } from "@/lib/utils/cn";

type ConsequenceSentenceProps = {
    children: ReactNode;
    state?: Extract<FieldValidationState, "warning" | "failed" | "passed">;
    className?: string;
};

export function ConsequenceSentence({ children, state = "warning", className }: ConsequenceSentenceProps) {
    return (
        <p data-consequence={state} className={cn("m-0 text-caption leading-snug", CONSEQUENCE_TONE[state], className)}>
            {children}
        </p>
    );
}
