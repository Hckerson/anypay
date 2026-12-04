import type { PeriodSeriesResponseDto } from "@/lib/contract/schemas";
import { WEB_ANALYTICS_TODAY } from "@/lib/data/analytics/web-analytics/audience";
import { visitorsAt } from "@/lib/data/analytics/web-analytics/traffic";

const DAY = 86_400_000;
const LENGTH = 180;

const dayAt = (offset: number) =>
    new Date(WEB_ANALYTICS_TODAY.getTime() - offset * DAY);

export const SIGN_UPS: PeriodSeriesResponseDto = {
    end: dayAt(-1).toISOString(),
    period: "day",
    points: Array.from({ length: LENGTH }, (_, index) => {
        const offset = LENGTH - 1 - index;
        const rate = 0.031 + Math.sin(offset / 3.1) * 0.004 - offset * 0.00002;
        return {
            key: dayAt(offset).toISOString().slice(0, 10),
            value: Math.round(visitorsAt(offset, false) * rate),
        };
    }),
    start: dayAt(LENGTH - 1).toISOString(),
};
