import { Mark } from "@/components/brand/mark";
import { Wordmark } from "@/components/brand/wordmark";
import { cn } from "@/lib/utils/cn";

export function Lockup({ className, markClassName }: { className?: string; markClassName?: string }) {
    return (
        <span
            className={cn(
                "inline-flex items-center gap-(--gaps-mark) text-text",
                className,
            )}
        >
            <Mark className={markClassName} />
            <Wordmark />
        </span>
    );
}
