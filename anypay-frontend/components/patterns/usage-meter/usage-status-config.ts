import type { UsageStatus, UsageStatusConfig } from "@/lib/types/usage-meter";

export const usageStatusConfig: Record<UsageStatus, UsageStatusConfig> = {
    critical: {
        color: "var(--color-destructive)",
        label: "Critical",
        tone: "bad",
    },
    ok: {
        color: "var(--color-chart-2)",
        label: "Within limit",
        tone: "good",
    },
    over: {
        color: "var(--color-destructive)",
        label: "Over limit",
        tone: "bad",
    },
    warning: {
        color: "var(--color-warning)",
        label: "Nearing limit",
        tone: "warning",
    },
};
