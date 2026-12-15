"use client";

import { useSyncExternalStore } from "react";
import { Callout } from "@/components/features/callout";
import { readConnection, readServerConnection, subscribeConnection } from "@/lib/network";
import { CONNECTION_COPY } from "@/lib/site/constants";
import { CONNECTION_NOTICE_DOCK } from "@/lib/ui/site-notice";

const TONE = { offline: "warning", back: "success" } as const;

export function ConnectionNotice() {
    const connection = useSyncExternalStore(subscribeConnection, readConnection, readServerConnection);
    if (connection === "online") return null;
    const copy = CONNECTION_COPY[connection];
    return (
        <div className={CONNECTION_NOTICE_DOCK}>
            <Callout tone={TONE[connection]} title={copy.title} description={copy.body} />
        </div>
    );
}
