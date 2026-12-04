import { ACTIVITY_NOW } from "@/lib/data/analytics/web-analytics/activity";
import type { ShellNotification } from "@/lib/types/app-shell-01";

export const NOTIFICATIONS_NOW = ACTIVITY_NOW;

const minutesAgo = (minutes: number) =>
    new Date(NOTIFICATIONS_NOW.getTime() - minutes * 60_000);

export const SHELL_NOTIFICATIONS: ShellNotification[] = [
    {
        at: minutesAgo(12),
        body: "Visitors to /pricing are three times the usual for a Friday afternoon.",
        id: "notification-01",
        read: false,
        title: "Traffic spike on /pricing",
    },
    {
        at: minutesAgo(48),
        body: "The Signed up goal passed 1,000 completions this month.",
        id: "notification-02",
        read: false,
        title: "Goal reached",
    },
    {
        at: minutesAgo(190),
        body: "Your weekly traffic report for 15 to 21 September is ready.",
        id: "notification-03",
        read: false,
        title: "Weekly report ready",
    },
    {
        at: minutesAgo(380),
        body: "news.ycombinator.com sent 412 visitors to /blog/launch-week today.",
        id: "notification-04",
        read: true,
        title: "New referrer",
    },
    {
        at: minutesAgo(60 * 26),
        body: "Kenji Watanabe can now view reports for docs.example.com.",
        id: "notification-05",
        read: true,
        title: "Teammate joined",
    },
    {
        at: minutesAgo(60 * 74),
        body: "The tracking script on status.example.com was updated to the latest version.",
        id: "notification-06",
        read: true,
        title: "Tracking script updated",
    },
];
