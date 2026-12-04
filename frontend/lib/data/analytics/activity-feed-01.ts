import type { Activity } from "@/lib/types/analytics-sections";

const NOW = new Date(Date.UTC(2026, 8, 26, 15, 0));
const minutesAgo = (minutes: number) =>
    new Date(NOW.getTime() - minutes * 60_000);

export const activityFeed1ExampleProps = {
    activities: [
        {
            action: "commented on",
            actor: { avatar: "/images/avatar-02.webp", name: "Priya Nair" },
            at: minutesAgo(4),
            id: "a1",
            target: "Q4 pricing page",
        },
        {
            action: "invited",
            actor: { name: "Kenji Watanabe" },
            at: minutesAgo(38),
            id: "a2",
            target: "mei@example.com",
        },
        {
            action: "moved Onboarding checklist to",
            actor: { avatar: "/images/avatar-10.webp", name: "Mei Tanaka" },
            at: minutesAgo(190),
            id: "a3",
            target: "Done",
        },
        {
            action: "uploaded 3 files to",
            actor: { name: "Jonah Fischer" },
            at: minutesAgo(60 * 20),
            id: "a4",
            target: "Brand assets",
        },
        {
            action: "created the project",
            actor: { name: "Amara Okafor" },
            at: minutesAgo(60 * 23),
            id: "a5",
            target: "Mobile checkout",
        },
        {
            action: "closed 12 issues in",
            actor: { avatar: "/images/avatar-13.webp", name: "Lucas Silva" },
            at: minutesAgo(60 * 50),
            id: "a6",
            target: "Sprint 24",
        },
    ] satisfies Activity[],
    now: NOW,
    onViewAll: () => {},
    title: "Recent activity",
};
