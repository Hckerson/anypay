export const ANALYTICS_ROUTE = "/analytics";

export const ANALYTICS_TITLE = "Site analytics";

export const DEFAULT_RANGE = "30d";

export const QUERY_SETTLE_MS = 500;

export const RANGE_COPY = {
    comparedWith: "compared with",
    showing: "Showing",
} as const;

export const DEVICE_FILTER = {
    all: "All devices",
    change: "Change device",
    field: "Device",
    open: "Filter by device",
} as const;

export const EXPORT_FORMATS = [{ label: "Export as CSV", value: "csv" }];

export const EXPORT_FILENAME = "site-traffic.csv";

export const EXPORT_COLUMNS = {
    label: "Period",
    pageviews: "Page views",
    visitors: "Visitors",
    bounceRate: "Bounce rate (%)",
} as const;

export const TRAFFIC_TITLE = "Traffic";

export const TRAFFIC_BUSY = "Updating traffic";

export const TRAFFIC_METRICS = {
    bounceRate: "Bounce rate",
    pageviews: "Page views",
    visitors: "Visitors",
} as const;

export const trafficSummary = (
    hourly: boolean,
    label: string,
    visitors: string,
) =>
    `${hourly ? "The busiest hour was" : "The busiest day was"} ${label}, with ${visitors} visitors.`;

export const REALTIME_TITLE = "Right now";

export const REALTIME_DESCRIPTION = "Visitors in the last 5 minutes.";

export const BREAKDOWNS_BUSY = "Updating sources, pages and locations";

export const FLOW_TITLE = "Traffic flow";

export const FLOW_DESCRIPTION =
    "Sessions from each source, through the page they landed on, to how the visit ended.";

export const FLOW_OUTCOMES = {
    bounced: { id: "bounced", label: "Bounced" },
    browsed: {
        color: "var(--color-chart-5)",
        id: "browsed",
        label: "Kept browsing",
    },
    signedUp: {
        color: "var(--color-chart-3)",
        id: "signed-up",
        label: "Signed up",
    },
} as const;

export const TOP_PAGES_TITLE = "Top pages";

export const pagesSummary = (share: string, path: string) =>
    `${share} of visits are to ${path}.`;

export const COUNTRIES_TITLE = "Top countries";

export const COUNTRIES_UNIT = "visitors";

export const COUNTRIES_LIMIT = 6;

export const BROWSERS_TITLE = "Browsers";

export const OTHER_LABEL = "Other";

export const browserSummary = (first: string, second: string, share: string) =>
    `${first} and ${second} serve ${share} of visitors.`;

export const RANGE_SEGMENTS = [
    { label: "Today", value: "today" },
    { label: "7 days", value: "7d" },
    { label: "30 days", value: "30d" },
    { label: "90 days", value: "90d" },
] as const;

export const RANGE_GROUP_LABEL = "Date range";

export const COMPARE_LABEL = "Compare";

export const FRESHNESS_PREFIX = "Updated";

export const kpiComparison = (days: number, hourly: boolean) =>
    hourly
        ? { long: "yesterday", short: "vs yesterday" }
        : { long: `the ${days} days before`, short: `vs prev ${days}d` };

export const KPI_LABELS = {
    bounceRate: "Bounce rate",
    conversion: "Sign-up rate",
    signUps: "Sign-ups",
    visitors: "Visitors",
} as const;

export const PLANS_TITLE = "Revenue by plan";

export const PLANS_PERIOD = "in the last 30 days";

export const ACTIVITY_TITLE = "Recent activity";

export const ACTIVITY_PREVIEW = 6;
