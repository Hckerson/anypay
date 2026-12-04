import { ChangeAmount } from "@/components/patterns/change-amount";
import { cn } from "@/lib/utils/cn";

type LeaderboardRankChangeProps = {
    change: number | "new";
    className?: string;
};

function LeaderboardRankChange({
    change,
    className,
}: LeaderboardRankChangeProps) {
    if (change === "new") {
        return (
            <span className={cn("text-info text-sm font-medium", className)}>
                New
            </span>
        );
    }

    if (change === 0) {
        return (
            <span
                className={cn(
                    "text-muted-foreground text-sm font-medium whitespace-nowrap",
                    className,
                )}
            >
                No change
            </span>
        );
    }

    const isUp = change > 0;

    return (
        <ChangeAmount
            change={change}
            className={cn(
                "text-sm font-medium whitespace-nowrap tabular-nums",
                isUp ? "text-success" : "text-error",
                className,
            )}
        >
            {Math.abs(change)}
            <span className="sr-only">
                {" "}
                {Math.abs(change) === 1 ? "place" : "places"}
            </span>
        </ChangeAmount>
    );
}

export { LeaderboardRankChange };
export type { LeaderboardRankChangeProps };
