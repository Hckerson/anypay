import type { ActivePage } from "@/lib/types/analytics-sections";

export const realtime1ExampleProps = {
    activeUsers: 1_284,
    description:
        "People on the site in the last 5 minutes, and the pages they are on.",
    pageViews: [
        28, 30, 61, 52, 46, 42, 44, 36, 47, 53, 37, 33, 54, 46, 35, 41, 38, 46,
        38, 61, 36, 58, 34, 33, 33, 38, 47, 54, 31, 59, 47, 49, 51, 61, 49, 59,
        56, 29, 34, 40, 42, 29, 31, 54, 41, 43, 44, 60, 52, 51, 39, 40, 33, 33,
        59, 39, 34, 49, 39, 29,
    ],
    pages: [
        { path: "/pricing", users: 312 },
        { path: "/", users: 268 },
        { path: "/docs/quickstart", users: 194 },
        { path: "/blog/launch-week", users: 151 },
        { path: "/changelog", users: 87 },
    ] satisfies ActivePage[],
    title: "Right now",
};
