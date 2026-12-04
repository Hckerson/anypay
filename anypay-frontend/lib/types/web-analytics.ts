import type { PeriodSeriesResponseDto } from "@/lib/contract/schemas";
import type { Activity, ActivePage } from "@/lib/types/analytics-sections";

export interface DeviceProfile {
    bounce: number;
    name: string;
    pagesPerVisit: number;
    share: number;
}

export interface TrafficSource {
    id: string;
    label: string;
    weights: number[];
}

export interface LandingPage {
    browsed: number;
    id: string;
    label: string;
    signedUp: number;
}

export interface PageShare {
    path: string;
    share: number;
}

export interface CountryShare {
    code: string;
    name: string;
    share: number;
}

export interface BrowserShare {
    color: string;
    label: string;
    shares: number[];
}

export interface PlanSales {
    category: string;
    name: string;
    revenue: number;
    units: number;
}

export interface KpiSeries {
    changeType?: "percent" | "points" | "count";
    goodDirection?: "up" | "down";
    history: number[];
    key: string;
    label: string;
    labels: string[];
    previous: number;
    previousHistory: number[];
    value: number;
}

export interface WebAnalyticsData {
    activities: Activity[];
    activityNow: Date;
    browsers: BrowserShare[];
    countries: CountryShare[];
    devices: DeviceProfile[];
    landings: Record<string, Record<string, number>>;
    pages: LandingPage[];
    plans: PlanSales[];
    realtime: {
        activeUsers: number;
        pageViews: number[];
        pages: ActivePage[];
    };
    signUps: PeriodSeriesResponseDto;
    sources: TrafficSource[];
    today: Date;
    topPages: PageShare[];
    updatedAt: Date;
}
