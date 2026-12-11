"use client";

import { useSyncExternalStore } from "react";
import {
    readAnnouncement,
    readServerAnnouncement,
    subscribeAnnouncements,
} from "@/lib/announce";

const readPolite = () => readAnnouncement("polite");

const readAssertive = () => readAnnouncement("assertive");

export function Announcer() {
    const polite = useSyncExternalStore(
        subscribeAnnouncements,
        readPolite,
        readServerAnnouncement,
    );
    const assertive = useSyncExternalStore(
        subscribeAnnouncements,
        readAssertive,
        readServerAnnouncement,
    );

    return (
        <div className="sr-only">
            <div role="status" aria-live="polite" aria-atomic="true">
                <span key={polite.count}>{polite.message}</span>
            </div>
            <div role="alert" aria-live="assertive" aria-atomic="true">
                <span key={assertive.count}>{assertive.message}</span>
            </div>
        </div>
    );
}
