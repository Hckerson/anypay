import {
    BlockReady,
    type BlockState,
    SkeletonText,
} from "@/components/patterns/block-state";
import { KPIValue } from "@/components/patterns/kpi";
import { formatNumber, formatPercent } from "@/lib/format";
import type { Flow1Stats } from "@/lib/types/analytics-sections";

interface Flow1SummaryProps {
    state?: BlockState;
    stats: Flow1Stats;
    unit: string;
}

export const Flow1Summary = ({ state, stats, unit }: Flow1SummaryProps) => {
    const { best, bounced, converted, goalLabel, sessions } = stats;
    const percent = (value: number) => formatPercent(value / (sessions || 1));

    if (state === "empty" || state === "error")
        return (
            <div className="border-t pt-4">
                <KPIValue />
            </div>
        );

    return (
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t pt-4 @lg:grid-cols-3 @lg:items-start">
            <div className="col-span-2 flex flex-col gap-1 @lg:col-span-1">
                <dt className="text-muted-foreground text-sm">
                    {state ? <SkeletonText className="w-20" /> : goalLabel}
                </dt>
                <dd>
                    <KPIValue value={converted} format={percent} />
                </dd>
                <BlockReady className="text-xs">
                    <dd className="text-muted-foreground text-xs tabular-nums">
                        {formatNumber(converted)} of {formatNumber(sessions)}{" "}
                        {unit}
                    </dd>
                </BlockReady>
            </div>
            <div className="flex flex-col gap-1">
                <dt className="text-muted-foreground text-sm">Dropped off</dt>
                <dd>
                    <KPIValue
                        className="text-2xl"
                        value={bounced}
                        format={percent}
                    />
                </dd>
            </div>
            {(state || best) && (
                <div className="flex flex-col gap-1">
                    <dt className="text-muted-foreground text-sm">
                        Converts best
                    </dt>
                    <dd className="text-2xl font-light tracking-tight">
                        {state ? (
                            <SkeletonText className="w-[4em]" />
                        ) : (
                            best?.label
                        )}
                    </dd>
                    <BlockReady className="text-xs">
                        <dd className="text-muted-foreground text-xs tabular-nums">
                            {formatPercent(best?.rate ?? 0, {
                                maximumFractionDigits: 0,
                            })}{" "}
                            of its {unit}
                        </dd>
                    </BlockReady>
                </div>
            )}
        </dl>
    );
};
