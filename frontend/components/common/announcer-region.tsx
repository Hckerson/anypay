"use client";
import { useSyncExternalStore } from "react";
import {
    readAnnouncement,
    readServerAnnouncement,
    subscribeAnnouncements,
} from "@/lib/announce";
import type { Politeness } from "@/lib/types/announce";

export function AnnouncerRegion({ politeness }: { politeness: Politeness }) {
    const { message, count } = useSyncExternalStore(
        subscribeAnnouncements,
        () => readAnnouncement(politeness),
        readServerAnnouncement,
    );
    return (
        <div
            role={politeness === "assertive" ? "alert" : "status"}
            aria-live={politeness}
            aria-atomic="true"
            className="sr-only"
        >
            <span key={count}>{message}</span>
        </div>
    );
}
