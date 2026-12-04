import { BREAKDOWN_OTHER_COLOR } from "@/components/patterns/breakdown";
import type { DateRangePreset } from "@/components/patterns/dashboard-header";
import { buildFlow } from "@/components/sections/analytics/web-analytics/build-flow";
import { buildTraffic } from "@/components/sections/analytics/web-analytics/build-traffic";
import {
    OTHER_LABEL,
    browserSummary,
    pagesSummary,
} from "@/lib/analytics/constants";
import { buildKpis } from "@/lib/analytics/build-kpis";
import { splitTotal } from "@/lib/analytics/split-total";
import { mixDevices } from "@/lib/analytics/traffic-model";
import { formatPercent } from "@/lib/format";
import type { WebAnalyticsData } from "@/lib/types/web-analytics";

const wholePercent = (ratio: number) =>
    formatPercent(ratio, { maximumFractionDigits: 0 });

export function buildAnalyticsData(
    device: string | null,
    preset: DateRangePreset,
    data: WebAnalyticsData,
) {
    const mix = mixDevices(data.devices, device);
    const { now, traffic } = buildTraffic(mix, preset, data.today);
    const flow = buildFlow(mix, Math.round(now.visitors * 1.24), data);

    const browserShares = data.browsers.map(
        (browser) =>
            mix.devices.reduce(
                (sum, item) => sum + item.weight * browser.shares[item.index],
                0,
            ) / mix.share,
    );
    const browsers = splitTotal(now.visitors, [
        ...browserShares,
        1 - browserShares.reduce((sum, value) => sum + value, 0),
    ]).map((value, index) => ({
        color: data.browsers[index]?.color ?? BREAKDOWN_OTHER_COLOR,
        label: data.browsers[index]?.label ?? OTHER_LABEL,
        value,
    }));
    const [first, second] = [...browsers].sort((a, b) => b.value - a.value);

    const pages = splitTotal(
        Math.round(
            now.visitors *
                data.topPages.reduce((sum, page) => sum + page.share, 0),
        ),
        data.topPages.map((page) => page.share),
    ).map((visitors, index) => ({ path: data.topPages[index].path, visitors }));
    const pageVisits = pages.reduce((sum, page) => sum + page.visitors, 0);

    return {
        browsers,
        browserSummary: browserSummary(
            first.label,
            second.label,
            wholePercent((first.value + second.value) / now.visitors),
        ),
        countries: splitTotal(
            now.visitors,
            data.countries.map((country) => country.share),
        ).map((value, index) => ({
            code: data.countries[index].code,
            name: data.countries[index].name,
            value,
        })),
        flow,
        kpis: buildKpis(
            mix,
            preset,
            data.today,
            data.signUps.points.map((point) => point.value),
        ),
        pages,
        pagesSummary: pagesSummary(
            wholePercent(pages[0].visitors / pageVisits),
            pages[0].path,
        ),
        traffic,
    };
}
