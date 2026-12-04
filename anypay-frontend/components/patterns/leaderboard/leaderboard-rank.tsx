import type { VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";
import { medalStyles, rankVariants } from "./leaderboard-variants";

interface LeaderboardRankProps extends VariantProps<typeof rankVariants> {
    className?: string;
    medal?: boolean;
    rank: number;
}

function LeaderboardRank({
    className,
    medal = false,
    rank,
    variant = "plain",
}: LeaderboardRankProps) {
    return (
        <span
            className={cn(
                rankVariants({ variant }),
                medal && variant === "badge" && medalStyles[rank],
                className,
            )}
        >
            <span className="sr-only">Rank </span>
            {rank}
        </span>
    );
}

export { LeaderboardRank };
export type { LeaderboardRankProps };
