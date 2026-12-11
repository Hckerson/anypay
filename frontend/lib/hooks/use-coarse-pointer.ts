import { useSyncExternalStore } from "react";
import { COARSE_POINTER_QUERY } from "@/lib/wallet/constants";

const subscribe = (notify: () => void) => {
    const query = matchMedia(COARSE_POINTER_QUERY);
    query.addEventListener("change", notify);
    return () => query.removeEventListener("change", notify);
};

const read = () => matchMedia(COARSE_POINTER_QUERY).matches;

const readServer = () => false;

export const useCoarsePointer = () =>
    useSyncExternalStore(subscribe, read, readServer);
