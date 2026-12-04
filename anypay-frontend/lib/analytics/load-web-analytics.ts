import "server-only";
import { periodSeriesResponseDtoSchema } from "@/lib/contract/schemas";
import {
    LANDINGS,
    LANDING_PAGES,
    SOURCES,
    TOP_PAGES,
} from "@/lib/data/analytics/web-analytics/acquisition";
import {
    ACTIVITY_NOW,
    SITE_ACTIVITY,
    UPDATED_AT,
} from "@/lib/data/analytics/web-analytics/activity";
import {
    BROWSERS,
    COUNTRIES,
    DEVICES,
    WEB_ANALYTICS_TODAY,
} from "@/lib/data/analytics/web-analytics/audience";
import { PLAN_SALES } from "@/lib/data/analytics/web-analytics/plans";
import {
    ACTIVE_PAGES,
    ACTIVE_USERS,
    REALTIME_PAGE_VIEWS,
} from "@/lib/data/analytics/web-analytics/realtime";
import { SIGN_UPS } from "@/lib/data/analytics/web-analytics/sign-ups";
import type { WebAnalyticsData } from "@/lib/types/web-analytics";

export async function loadWebAnalytics(): Promise<WebAnalyticsData> {
    const signUps = periodSeriesResponseDtoSchema.parse(SIGN_UPS);

    return {
        activities: SITE_ACTIVITY,
        activityNow: ACTIVITY_NOW,
        browsers: BROWSERS,
        countries: COUNTRIES,
        devices: DEVICES,
        landings: LANDINGS,
        pages: LANDING_PAGES,
        plans: PLAN_SALES,
        realtime: {
            activeUsers: ACTIVE_USERS,
            pageViews: REALTIME_PAGE_VIEWS,
            pages: ACTIVE_PAGES,
        },
        signUps,
        sources: SOURCES,
        today: WEB_ANALYTICS_TODAY,
        topPages: TOP_PAGES,
        updatedAt: UPDATED_AT,
    };
}
