import type { Announcement, Politeness } from "@/lib/types/announce";

type Announcements = Record<Politeness, Announcement>;

const EMPTY: Announcement = { message: "", count: 0 };

let state: Announcements = { polite: EMPTY, assertive: EMPTY };

const listeners = new Set<() => void>();

export const announce = (
    message: string,
    politeness: Politeness = "polite",
) => {
    const count = state[politeness].count + 1;
    state = { ...state, [politeness]: { message, count } };
    listeners.forEach((notify) => notify());
};

export const subscribeAnnouncements = (notify: () => void) => {
    listeners.add(notify);
    return () => {
        listeners.delete(notify);
    };
};

export const readAnnouncement = (politeness: Politeness) => state[politeness];

export const readServerAnnouncement = () => EMPTY;
