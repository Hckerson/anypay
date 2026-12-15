"use client";

import { HbDashHeader } from "@/components/features/hb-dash-header";
import { HbRail } from "@/components/features/hb-rail";
import { HbTicker } from "@/components/features/hb-ticker";
import { PreviewActivityCard } from "@/components/sections/preview-activity-card";
import { PreviewAllocationCard } from "@/components/sections/preview-allocation-card";
import { PreviewBalanceCard } from "@/components/sections/preview-balance-card";
import { PreviewChartCard } from "@/components/sections/preview-chart-card";
import { PreviewHoldingsCard } from "@/components/sections/preview-holdings-card";
import type { PreviewResponseDto, WalletActivityResponseDto } from "@/lib/contract/schemas";
import { shortAddress } from "@/lib/address";
import { useClientNow } from "@/lib/hooks/use-client-now";
import { useHoldingsSafety } from "@/lib/hooks/use-holdings-safety";
import { focusPlanTrial } from "@/lib/preview/actions";
import { usePreviewDashboard } from "@/lib/hooks/use-preview-dashboard";
import { DASH_COPY } from "@/lib/preview/copy";
import { microToNumber } from "@/lib/preview/format";
import { relativeTime } from "@/lib/time";
import type { PreviewSeed } from "@/lib/types/preview";
import { HB_APP, HB_CONTENT, HB_MAIN, HB_ROOT, HB_ROW } from "@/lib/ui/hb-crypto";

type PreviewDashboardProps = {
    scan: PreviewResponseDto;
    activity: { data: WalletActivityResponseDto | undefined; pending: boolean; failed: boolean; retry: () => void };
    seed: PreviewSeed | null;
    guest: boolean;
    onShare: () => void;
};

export function PreviewDashboard({ scan, activity, seed, guest, onShare }: PreviewDashboardProps) {
    const dash = usePreviewDashboard(scan, seed);
    const now = useClientNow();
    const safety = useHoldingsSafety(scan.tokens);
    const scanned = now === null ? new Date(scan.scannedAt).toISOString().slice(11, 16) : relativeTime(scan.scannedAt, now);
    return (
        <div className={HB_ROOT} data-hb-crypto>
            <div className={HB_APP}>
                <HbRail address={scan.address} current={dash.nav} onNav={dash.setNav} />
                <div className={HB_MAIN}>
                    <HbDashHeader
                        subline={DASH_COPY.subline(shortAddress(scan.address), scan.tokens.length, scanned)}
                        masked={dash.masked}
                        onMask={dash.toggleMask}
                        onFind={dash.find}
                        guest={guest}
                    />
                    <HbTicker items={dash.ticker} />
                    <div className={HB_CONTENT}>
                        <div className={HB_ROW}>
                            <PreviewBalanceCard
                                total={microToNumber(scan.totalValueUsdMicro)}
                                day={dash.day}
                                series={dash.series}
                                seriesCount={dash.seriesCount}
                                unpriced={scan.excluded.length}
                                scanned={scanned}
                                source={scan.source}
                                masked={dash.masked}
                                canCheckAll={safety.hasMore}
                                onCheckAll={safety.checkAll}
                                onTryPlan={focusPlanTrial}
                                onShare={onShare}
                            />
                            <PreviewAllocationCard
                                slices={dash.slices}
                                count={scan.tokens.length}
                                selected={dash.asset?.option.mint ?? null}
                                hot={dash.hot}
                                onHot={dash.setHot}
                                onPick={dash.pickAsset}
                            />
                        </div>
                        <div className={HB_ROW}>
                            {dash.asset ? <PreviewChartCard asset={dash.asset} range={dash.range} onRange={dash.pickRange} seed={seed} /> : null}
                            <PreviewActivityCard
                                activity={activity.data}
                                scan={scan}
                                pending={activity.pending}
                                failed={activity.failed}
                                masked={dash.masked}
                                onRetry={activity.retry}
                            />
                        </div>
                        <PreviewHoldingsCard
                            scan={scan}
                            safety={safety}
                            rows={dash.sorted}
                            sort={dash.sort}
                            onSort={dash.toggleSort}
                            selected={dash.asset?.option.mint ?? null}
                            detailOpen={dash.detailOpen}
                            onPick={dash.pickAsset}
                            onClose={dash.closeDetail}
                            masked={dash.masked}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
