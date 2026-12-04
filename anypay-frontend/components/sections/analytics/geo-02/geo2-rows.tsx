import { CountryFlag } from "@/components/patterns/country-flag";
import {
    Leaderboard,
    LeaderboardBar,
    LeaderboardItem,
    LeaderboardLabel,
    LeaderboardValue,
} from "@/components/patterns/leaderboard";
import { formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils/cn";

interface Geo2RowsProps {
    formatter: (value: number) => string;
    largest: number;
    rows: { code?: string; key: string; name: string | null; value: number }[];
    total: number;
}

export const Geo2Rows = ({
    formatter,
    largest,
    rows,
    total,
}: Geo2RowsProps) => {
    const share = (value: number) =>
        formatPercent(total > 0 ? value / total : 0, {
            maximumFractionDigits: 1,
            minimumFractionDigits: 1,
        });

    return (
        <Leaderboard>
            {rows.map((row, index) => (
                <LeaderboardItem key={row.key}>
                    <LeaderboardBar
                        className={
                            row.code === undefined
                                ? "bg-muted"
                                : index === 0
                                  ? "bg-chart-2/32"
                                  : undefined
                        }
                        delay={index * 100}
                        value={largest > 0 ? (row.value / largest) * 100 : 0}
                    />
                    <CountryFlag code={row.code} />
                    <LeaderboardLabel
                        className={cn(
                            "truncate",
                            row.code === undefined && "text-muted-foreground",
                        )}
                    >
                        {row.name}
                    </LeaderboardLabel>
                    <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
                        {share(row.value)}
                        <span className="sr-only"> of total</span>
                    </span>
                    <LeaderboardValue className="w-14">
                        {formatter(row.value)}
                    </LeaderboardValue>
                </LeaderboardItem>
            ))}
        </Leaderboard>
    );
};
