import type { Presence, PresenceConfig } from "@/lib/types/team";

export const presenceConfig: Record<Presence, PresenceConfig> = {
    away: { dot: "bg-warning", label: "Away", tone: "warning" },
    offline: {
        dot: "border-muted-foreground bg-background border-2",
        label: "Offline",
        tone: "neutral",
    },
    online: {
        dot: "bg-success",
        label: "Online",
        tone: "good",
    },
};

export const presenceOrder: Presence[] = ["online", "away", "offline"];
