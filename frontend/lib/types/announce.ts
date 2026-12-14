import type { ANNOUNCE_POLITENESS } from "@/lib/constants";

export type Politeness = (typeof ANNOUNCE_POLITENESS)[number];

export type Announcement = { message: string; count: number };
