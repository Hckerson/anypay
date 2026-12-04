import type { StatusTone } from "@/lib/types/status-tone";

export type Presence = "online" | "away" | "offline";

export interface Person {
    avatar?: string;
    id: string;
    name: string;
    presence?: Presence;
}

export interface PresenceConfig {
    dot: string;
    label: string;
    tone: StatusTone;
}

export type AvatarSize = "sm" | "default" | "lg";

export interface WorkloadBarPart {
    done?: boolean;
    fill: string;
    value: number;
}

export interface WorkloadLegendItem {
    fill: string;
    key: string;
    label: string;
    value: number;
}
