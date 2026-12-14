import { STATS_COPY } from "@/lib/stats/constants";
import { longLabel } from "@/lib/stats/period";
import type { SignupStats } from "@/lib/types/stats";
import { METRIC, METRIC_TABLE, seriesColor } from "@/lib/ui/metric-card";

type MetricCardTableProps = { stats: SignupStats; fmt: Intl.NumberFormat };

export function MetricCardTable({ stats, fmt }: MetricCardTableProps) {
    const { period, points, sources } = stats;
    return (
        <div className={METRIC_TABLE.wrap}>
            <table className={METRIC_TABLE.table}>
                <caption className={METRIC_TABLE.caption}>{STATS_COPY.tableCaption[period]}</caption>
                <thead className={METRIC_TABLE.head}>
                    <tr>
                        <th className={METRIC_TABLE.th} scope="col">
                            {STATS_COPY.bucket[period]}
                        </th>
                        {sources.map((name, i) => (
                            <th className={METRIC_TABLE.th} key={name} scope="col">
                                <span className={METRIC_TABLE.key}>
                                    <span aria-hidden="true" className={METRIC.swatch} style={{ background: seriesColor(i) }} />
                                    {name}
                                </span>
                            </th>
                        ))}
                        <th className={METRIC_TABLE.th} scope="col">
                            {STATS_COPY.totalColumn}
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {points.map((point) => (
                        <tr className={METRIC_TABLE.row} key={point.key}>
                            <th className={METRIC_TABLE.rowHead} scope="row">
                                {longLabel(period, point.key)}
                            </th>
                            {point.values.map((value, i) => (
                                <td className={METRIC_TABLE.cell} key={sources[i]}>
                                    {fmt.format(value)}
                                </td>
                            ))}
                            <td className={METRIC_TABLE.total}>{fmt.format(point.values.reduce((sum, value) => sum + value, 0))}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
