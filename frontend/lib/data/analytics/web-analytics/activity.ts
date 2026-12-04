import type { Activity } from "@/lib/types/analytics-sections";

export const ACTIVITY_NOW = new Date(Date.UTC(2026, 8, 25, 15, 0));

const minutesAgo = (minutes: number) =>
    new Date(ACTIVITY_NOW.getTime() - minutes * 60_000);

export const UPDATED_AT = minutesAgo(2);

export const SITE_ACTIVITY: Activity[] = [
    {
        action: "published",
        actor: { name: "Priya Nair" },
        at: minutesAgo(6),
        id: "activity-01",
        target: "/blog/launch-week",
    },
    {
        action: "updated the pricing table on",
        actor: { name: "Kenji Watanabe" },
        at: minutesAgo(42),
        id: "activity-02",
        target: "/pricing",
    },
    {
        action: "started the A/B test",
        actor: { name: "Mei Tanaka" },
        at: minutesAgo(130),
        id: "activity-03",
        target: "Pricing hero copy",
    },
    {
        action: "added the goal",
        actor: { name: "Jonah Fischer" },
        at: minutesAgo(205),
        id: "activity-04",
        target: "Signed up",
    },
    {
        action: "launched the campaign",
        actor: { name: "Amara Okafor" },
        at: minutesAgo(60 * 19),
        id: "activity-05",
        target: "Autumn newsletter",
    },
    {
        action: "shipped release notes to",
        actor: { name: "Lucas Silva" },
        at: minutesAgo(60 * 22),
        id: "activity-06",
        target: "/changelog",
    },
    {
        action: "rewrote",
        actor: { name: "Priya Nair" },
        at: minutesAgo(60 * 27),
        id: "activity-07",
        target: "/docs/getting-started",
    },
    {
        action: "paused the ad group",
        actor: { name: "Amara Okafor" },
        at: minutesAgo(60 * 31),
        id: "activity-08",
        target: "Brand search, EU",
    },
    {
        action: "posted a role on",
        actor: { name: "Jonah Fischer" },
        at: minutesAgo(60 * 46),
        id: "activity-09",
        target: "/careers",
    },
    {
        action: "connected the domain",
        actor: { name: "Kenji Watanabe" },
        at: minutesAgo(60 * 50),
        id: "activity-10",
        target: "docs.example.com",
    },
];
