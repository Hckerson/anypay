import { useSyncExternalStore } from "react";
import { MOBILE_MEDIA_QUERY } from "@/lib/constants";

const subscribe = (onChange: () => void) => {
    const query = window.matchMedia(MOBILE_MEDIA_QUERY);

    query.addEventListener("change", onChange);

    return () => query.removeEventListener("change", onChange);
};

const getSnapshot = () => window.matchMedia(MOBILE_MEDIA_QUERY).matches;

const getServerSnapshot = () => false;

export function useIsMobile() {
    return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
