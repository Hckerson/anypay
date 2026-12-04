import { BlockStateRows } from "@/components/patterns/block-state";
import {
    Leaderboard,
    LeaderboardBar,
    LeaderboardItem,
    LeaderboardLabel,
    LeaderboardValue,
} from "@/components/patterns/leaderboard";
import { LiveNumber } from "@/components/patterns/realtime";
import type { ActivePage } from "@/lib/types/analytics-sections";

interface Realtime1PagesProps {
    loading: boolean;
    pages: ActivePage[];
    ready: boolean;
}

export const Realtime1Pages = ({
    loading,
    pages,
    ready,
}: Realtime1PagesProps) => {
    const top = Math.max(1, ...pages.map((page) => page.users));

    return (
        <div className="flex flex-col gap-1.5">
            <div className="text-muted-foreground flex justify-between px-2 text-xs">
                <span>Top pages</span>
                <span>Users</span>
            </div>
            {loading && <BlockStateRows rows={5} />}
            {ready && (
                <Leaderboard>
                    {pages.map((page, index) => (
                        <LeaderboardItem key={page.path}>
                            <LeaderboardBar
                                className={
                                    index === 0 ? "bg-chart-2/32" : undefined
                                }
                                value={(page.users / top) * 100}
                            />
                            <LeaderboardLabel className="truncate">
                                {page.path}
                            </LeaderboardLabel>
                            <LeaderboardValue>
                                <LiveNumber value={page.users} />
                            </LeaderboardValue>
                        </LeaderboardItem>
                    ))}
                </Leaderboard>
            )}
        </div>
    );
};
