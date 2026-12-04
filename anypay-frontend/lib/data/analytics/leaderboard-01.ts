import type { PageStat } from "@/lib/types/analytics-sections";

export const leaderboard1ExampleProps = {
    pages: [
        { path: "/", visitors: 18_420 },
        { path: "/pricing", visitors: 9_312 },
        { path: "/docs/getting-started", visitors: 7_845 },
        { path: "/blog/launch-week", visitors: 5_127 },
        { path: "/changelog", visitors: 3_406 },
        { path: "/careers", visitors: 1_982 },
    ] satisfies PageStat[],
    title: "Top pages",
};
