import type { PlanSales } from "@/lib/types/web-analytics";

export const PLAN_SALES: PlanSales[] = [
    {
        category: "Subscription",
        name: "Team annual",
        revenue: 52_800,
        units: 44,
    },
    {
        category: "Subscription",
        name: "Pro monthly",
        revenue: 38_610,
        units: 1_287,
    },
    {
        category: "Subscription",
        name: "Pro annual",
        revenue: 31_680,
        units: 110,
    },
    { category: "Contract", name: "Enterprise", revenue: 24_000, units: 2 },
    {
        category: "Subscription",
        name: "Team monthly",
        revenue: 17_460,
        units: 194,
    },
    { category: "Add-on", name: "Extra seats", revenue: 6_240, units: 520 },
];
