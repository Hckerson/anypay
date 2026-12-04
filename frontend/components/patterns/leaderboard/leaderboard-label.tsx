import { cn } from "@/lib/utils/cn";
import type { LeaderboardProps } from "./leaderboard";

function LeaderboardLabel({ children, className }: LeaderboardProps) {
    return <div className={cn("min-w-0 flex-1", className)}>{children}</div>;
}

export { LeaderboardLabel };
