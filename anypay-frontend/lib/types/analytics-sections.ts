import type { StatMetric } from "@/lib/types/stat-group";
import type { Person } from "@/lib/types/team";

export interface PageStat {
    path: string;
    visitors: number;
}

export interface ActivePage {
    path: string;
    users: number;
}

export interface Activity {
    action: string;
    actor: Pick<Person, "avatar" | "name">;
    at: Date;
    id: string;
    target?: string;
}

export interface SparklineMetric extends StatMetric {
    history: number[];
    labels?: string[];
    previousHistory?: number[];
}

export type SeriesPoint = Record<string, number | string> & { label: string };

export interface Flow1Stats {
    best?: { label: string; rate: number };
    bounced: number;
    converted: number;
    goalLabel?: string;
    sessions: number;
}
