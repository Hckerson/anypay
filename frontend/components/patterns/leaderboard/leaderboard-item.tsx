import type { VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { itemVariants } from "./leaderboard-variants";

type LeaderboardItemProps = {
    children: ReactNode;
    className?: string;
    size?: VariantProps<typeof itemVariants>["size"];
};

function LeaderboardItem({
    children,
    className,
    size = "default",
}: LeaderboardItemProps) {
    return (
        <li className={cn(itemVariants({ size }), className)}>{children}</li>
    );
}

export { LeaderboardItem };
export type { LeaderboardItemProps };
