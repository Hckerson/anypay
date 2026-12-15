import { useSyncExternalStore } from "react";
import { readDark, serverDark, subscribeDark } from "@/lib/theme/store";

export const useDarkTheme = () => useSyncExternalStore(subscribeDark, readDark, serverDark);
