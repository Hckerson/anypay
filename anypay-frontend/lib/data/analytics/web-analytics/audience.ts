import type {
    BrowserShare,
    CountryShare,
    DeviceProfile,
} from "@/lib/types/web-analytics";

export const WEB_ANALYTICS_TODAY = new Date(Date.UTC(2026, 8, 25));

export const DEVICES: DeviceProfile[] = [
    { bounce: 36, name: "Desktop", pagesPerVisit: 3.4, share: 0.55 },
    { bounce: 52, name: "Mobile", pagesPerVisit: 2.3, share: 0.39 },
    { bounce: 44, name: "Tablet", pagesPerVisit: 2.8, share: 0.06 },
];

export const COUNTRIES: CountryShare[] = [
    { code: "US", name: "United States", share: 0.34 },
    { code: "GB", name: "United Kingdom", share: 0.1 },
    { code: "DE", name: "Germany", share: 0.085 },
    { code: "IN", name: "India", share: 0.075 },
    { code: "CA", name: "Canada", share: 0.056 },
    { code: "FR", name: "France", share: 0.05 },
    { code: "BR", name: "Brazil", share: 0.038 },
    { code: "AU", name: "Australia", share: 0.034 },
    { code: "NL", name: "Netherlands", share: 0.025 },
    { code: "JP", name: "Japan", share: 0.022 },
    { code: "ES", name: "Spain", share: 0.02 },
    { code: "SE", name: "Sweden", share: 0.014 },
    { code: "MX", name: "Mexico", share: 0.013 },
    { code: "SG", name: "Singapore", share: 0.01 },
];

export const BROWSERS: BrowserShare[] = [
    {
        color: "var(--color-chart-2)",
        label: "Chrome",
        shares: [0.63, 0.47, 0.34],
    },
    {
        color: "var(--color-chart-3)",
        label: "Safari",
        shares: [0.13, 0.43, 0.6],
    },
    {
        color: "var(--color-chart-4)",
        label: "Edge",
        shares: [0.13, 0.01, 0.01],
    },
    {
        color: "var(--color-chart-5)",
        label: "Firefox",
        shares: [0.07, 0.02, 0.01],
    },
];
