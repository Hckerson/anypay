import type { SafetyReasonDto } from "@/lib/contract/schemas";
import { cn } from "@/lib/utils/cn";

type SafetyReasonsProps = {
    id?: string;
    reasons: SafetyReasonDto[];
    className?: string;
};

export function SafetyReasons({ id, reasons, className }: SafetyReasonsProps) {
    if (reasons.length === 0) return null;

    return (
        <span
            id={id}
            className={cn(
                "text-caption text-text-secondary flex flex-wrap gap-x-(--gaps-sm) gap-y-0.5",
                className,
            )}
        >
            {reasons.map((reason) => (
                <span key={reason.code}>
                    {reason.text}
                    {reason.measured ? (
                        <span className="font-mono tabular-nums">
                            {` (${reason.measured})`}
                        </span>
                    ) : null}
                </span>
            ))}
        </span>
    );
}
