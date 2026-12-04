import type {
    LandingPage,
    PageShare,
    TrafficSource,
} from "@/lib/types/web-analytics";

export const SOURCES: TrafficSource[] = [
    { id: "organic", label: "Organic search", weights: [0.41, 0.32, 0.38] },
    { id: "paid", label: "Paid ads", weights: [0.24, 0.21, 0.22] },
    { id: "social", label: "Social", weights: [0.12, 0.34, 0.24] },
    { id: "email", label: "Email", weights: [0.23, 0.13, 0.16] },
];

export const LANDINGS: Record<string, Record<string, number>> = {
    email: { home: 0.32, pricing: 0.68 },
    organic: { blog: 0.36, home: 0.53, pricing: 0.11 },
    paid: { home: 0.3, pricing: 0.7 },
    social: { blog: 0.75, home: 0.25 },
};

export const LANDING_PAGES: LandingPage[] = [
    { browsed: 0.53, id: "home", label: "Home", signedUp: 0.12 },
    { browsed: 0.42, id: "pricing", label: "Pricing", signedUp: 0.27 },
    { browsed: 0.35, id: "blog", label: "Blog", signedUp: 0.05 },
];

export const TOP_PAGES: PageShare[] = [
    { path: "/", share: 0.36 },
    { path: "/pricing", share: 0.19 },
    { path: "/docs/getting-started", share: 0.15 },
    { path: "/blog/launch-week", share: 0.1 },
    { path: "/changelog", share: 0.07 },
    { path: "/careers", share: 0.04 },
];
