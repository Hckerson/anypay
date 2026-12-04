import { visitorsAt } from "@/lib/data/analytics/web-analytics/traffic";
import type { DeviceProfile } from "@/lib/types/web-analytics";

export const mixDevices = (devices: DeviceProfile[], device: string | null) => {
    const weights = devices.map((item, index) => ({
        ...item,
        index,
        weight: device && item.name !== device ? 0 : item.share,
    }));
    const share = weights.reduce((sum, item) => sum + item.weight, 0);
    const weighted = (key: "bounce" | "pagesPerVisit") =>
        weights.reduce((sum, item) => sum + item.weight * item[key], 0) / share;
    return { devices: weights, share, weighted };
};

export type DeviceMix = ReturnType<typeof mixDevices>;

export const trafficPoint = (
    mix: DeviceMix,
    offset: number,
    hourly: boolean,
) => {
    const visitors = Math.round(visitorsAt(offset, hourly) * mix.share);
    return {
        bounceRate: Math.round(
            mix.weighted("bounce") +
                (hourly ? 0 : offset * 0.04) +
                Math.cos(offset / 2.3) * 2.5,
        ),
        pageviews: Math.round(
            visitors *
                (mix.weighted("pagesPerVisit") + Math.sin(offset / 3) * 0.2),
        ),
        visitors,
    };
};

export type TrafficPoint = ReturnType<typeof trafficPoint>;

export const trafficTotals = (points: TrafficPoint[]) => {
    const visitors = points.reduce((sum, item) => sum + item.visitors, 0);
    const pageviews = points.reduce((sum, item) => sum + item.pageviews, 0);
    const bounced = points.reduce(
        (sum, item) => sum + item.visitors * item.bounceRate,
        0,
    );
    return {
        bounceRate: Math.round(bounced / (visitors || 1)),
        pageviews,
        visitors,
    };
};
