"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { announce } from "@/lib/announce";
import { ONLINE_NOTICE_MS } from "@/lib/constants";
import { readOnline, readServerOnline, subscribeOnline } from "@/lib/network";
import { OFFLINE_NOTICE, ONLINE_NOTICE } from "@/lib/site/constants";

export function OfflineNotice() {
    const online = useSyncExternalStore(
        subscribeOnline,
        readOnline,
        readServerOnline,
    );
    const [wasOffline, setWasOffline] = useState(false);
    const [recovered, setRecovered] = useState(false);

    if (!online && !wasOffline) {
        setWasOffline(true);
        setRecovered(false);
    }
    if (online && wasOffline) {
        setWasOffline(false);
        setRecovered(true);
    }

    useEffect(() => {
        if (!online) announce(OFFLINE_NOTICE);
    }, [online]);

    useEffect(() => {
        if (!recovered) return;
        announce(ONLINE_NOTICE);
        const timer = setTimeout(() => setRecovered(false), ONLINE_NOTICE_MS);
        return () => clearTimeout(timer);
    }, [recovered]);

    if (online && !recovered) return null;

    return (
        <div className="border-border bg-background-muted text-text-secondary fixed inset-x-0 bottom-0 z-(--z-indices-fixed) border-t px-4 py-3 text-center text-sm">
            {online ? ONLINE_NOTICE : OFFLINE_NOTICE}
        </div>
    );
}
