import { cn } from "@/lib/utils/cn";
import type { LeaderboardProps } from "./leaderboard";

function LeaderboardValue({ children, className }: LeaderboardProps) {
    return (
        <div
            className={cn(
                "shrink-0 text-end font-medium tabular-nums",
                className,
            )}
        >
            {children}
        </div>
    );
}

export { LeaderboardValue };
