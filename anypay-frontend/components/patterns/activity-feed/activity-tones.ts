import type { ActivityTone } from "@/lib/types/activity";

export const activityToneClasses: Record<ActivityTone, string> = {
    accent: "bg-chart-2/15 text-foreground",
    danger: "bg-error/10 text-error",
    info: "bg-info/10 text-info",
    neutral: "bg-muted text-foreground",
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
};

export const activityToneColors: Record<ActivityTone, string> = {
    accent: "var(--color-chart-2)",
    danger: "var(--color-error)",
    info: "var(--color-info)",
    neutral: "var(--color-muted-foreground)",
    success: "var(--color-success)",
    warning: "var(--color-warning)",
};
