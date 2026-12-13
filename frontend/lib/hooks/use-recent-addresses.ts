import { useSyncExternalStore } from "react";
import { readRecent, readRecentOnServer, subscribeRecent } from "@/lib/preview/recent-store";

export const useRecentAddresses = () => useSyncExternalStore(subscribeRecent, readRecent, readRecentOnServer);
