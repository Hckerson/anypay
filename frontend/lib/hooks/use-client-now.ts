import { useSyncExternalStore } from "react";

const TICK_MS = 30_000;

let now = 0;

const subscribe = (notify: () => void) => {
    now = Date.now();
    const timer = setInterval(() => {
        now = Date.now();
        notify();
    }, TICK_MS);
    return () => clearInterval(timer);
};

const read = () => now || Date.now();

const readOnServer = () => null;

export const useClientNow = (): number | null => useSyncExternalStore(subscribe, read, readOnServer);
