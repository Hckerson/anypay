import { useSyncExternalStore } from "react";
import { readTheme, serverTheme, subscribeTheme, writeTheme } from "@/lib/theme/store";

export const useTheme = () =>
    [useSyncExternalStore(subscribeTheme, readTheme, serverTheme), writeTheme] as const;
