import {
    DARK_QUERY,
    DEFAULT_THEME,
    THEME_CHANGE_EVENT,
    THEME_STORAGE_KEY,
    THEMES,
} from "@/lib/theme/constants";

export type Theme = (typeof THEMES)[number];

const isTheme = (value: string | null): value is Theme =>
    THEMES.some((theme) => theme === value);

export const readTheme = (): Theme => {
    try {
        const stored = localStorage.getItem(THEME_STORAGE_KEY);
        return isTheme(stored) ? stored : DEFAULT_THEME;
    } catch {
        return DEFAULT_THEME;
    }
};

export const serverTheme = (): Theme => DEFAULT_THEME;

export const writeTheme = (theme: Theme) => {
    try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {}
    dispatchEvent(new Event(THEME_CHANGE_EVENT));
};

export const subscribeTheme = (onChange: () => void) => {
    addEventListener(THEME_CHANGE_EVENT, onChange);
    addEventListener("storage", onChange);
    return () => {
        removeEventListener(THEME_CHANGE_EVENT, onChange);
        removeEventListener("storage", onChange);
    };
};

export const readDark = () => {
    const theme = readTheme();
    return theme === "dark" || (theme === "system" && matchMedia(DARK_QUERY).matches);
};

export const serverDark = () => false;

export const subscribeDark = (onChange: () => void) => {
    const query = matchMedia(DARK_QUERY);
    query.addEventListener("change", onChange);
    const stop = subscribeTheme(onChange);
    return () => {
        query.removeEventListener("change", onChange);
        stop();
    };
};
