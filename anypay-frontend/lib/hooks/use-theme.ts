import { useCallback, useSyncExternalStore } from "react";
import {
    DEFAULT_THEME,
    THEMES,
    THEME_CHANGE_EVENT,
    THEME_STORAGE_KEY,
} from "@/lib/theme/constants";
import type { Theme } from "@/lib/types/theme";

const isTheme = (value: unknown): value is Theme =>
    THEMES.some((theme) => theme === value);

const read = (): Theme => {
    try {
        const stored = localStorage.getItem(THEME_STORAGE_KEY);
        return isTheme(stored) ? stored : DEFAULT_THEME;
    } catch {
        return DEFAULT_THEME;
    }
};

const subscribe = (notify: () => void) => {
    addEventListener("storage", notify);
    addEventListener(THEME_CHANGE_EVENT, notify);
    return () => {
        removeEventListener("storage", notify);
        removeEventListener(THEME_CHANGE_EVENT, notify);
    };
};

export const useTheme = () => {
    const theme = useSyncExternalStore<Theme>(
        subscribe,
        read,
        () => DEFAULT_THEME,
    );
    const setTheme = useCallback((next: Theme) => {
        try {
            localStorage.setItem(THEME_STORAGE_KEY, next);
        } catch {
            return;
        }
        dispatchEvent(new Event(THEME_CHANGE_EVENT));
    }, []);
    return { theme, setTheme };
};
