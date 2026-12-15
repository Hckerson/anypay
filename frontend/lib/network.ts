import { announce } from "@/lib/announce";
import { ONLINE_NOTICE_MS } from "@/lib/constants";
import { CONNECTION_COPY } from "@/lib/site/constants";
import type { Connection } from "@/lib/types/network";

export const subscribeOnline = (notify: () => void) => {
    addEventListener("online", notify);
    addEventListener("offline", notify);
    return () => {
        removeEventListener("online", notify);
        removeEventListener("offline", notify);
    };
};

export const readOnline = () => navigator.onLine;

export const readServerOnline = () => true;

let connection: Connection = "online";

let backTimer: ReturnType<typeof setTimeout> | undefined;

let stopListening: (() => void) | null = null;

const listeners = new Set<() => void>();

const emit = () => listeners.forEach((notify) => notify());

const settle = () => {
    connection = "online";
    emit();
};

const sync = () => {
    const next: Connection = readOnline() ? (connection === "offline" ? "back" : connection) : "offline";
    if (next === connection) return;
    connection = next;
    clearTimeout(backTimer);
    if (next === "offline") announce(CONNECTION_COPY.offline.title, "assertive");
    if (next === "back") {
        announce(CONNECTION_COPY.back.title, "polite");
        backTimer = setTimeout(settle, ONLINE_NOTICE_MS);
    }
    emit();
};

export const subscribeConnection = (notify: () => void) => {
    listeners.add(notify);
    if (!stopListening) {
        connection = readOnline() ? "online" : "offline";
        stopListening = subscribeOnline(sync);
    }
    return () => {
        listeners.delete(notify);
        if (listeners.size > 0) return;
        stopListening?.();
        stopListening = null;
        clearTimeout(backTimer);
    };
};

export const readConnection = () => connection;

export const readServerConnection = (): Connection => "online";
