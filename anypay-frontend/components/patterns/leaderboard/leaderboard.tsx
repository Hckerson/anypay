import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type LeaderboardProps = {
    children: ReactNode;
    className?: string;
};

function Leaderboard({ children, className }: LeaderboardProps) {
    return <ol className={cn("flex flex-col gap-1", className)}>{children}</ol>;
}

export { Leaderboard };
export type { LeaderboardProps };
