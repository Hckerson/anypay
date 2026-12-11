import {
    DARK_QUERY,
    DEFAULT_THEME,
    THEMES,
    THEME_CHANGE_EVENT,
    THEME_STORAGE_KEY,
} from "@/lib/theme/constants";

const storedTheme = () => {
    try {
        const stored = localStorage.getItem(THEME_STORAGE_KEY);
        return THEMES.find((theme) => theme === stored) ?? DEFAULT_THEME;
    } catch {
        return DEFAULT_THEME;
    }
};

export const readDark = () => {
    const theme = storedTheme();
    return (
        theme === "dark" ||
        (theme === "system" && matchMedia(DARK_QUERY).matches)
    );
};

export const readServerDark = () => false;

export const subscribeDark = (notify: () => void) => {
    const query = matchMedia(DARK_QUERY);
    query.addEventListener("change", notify);
    addEventListener("storage", notify);
    addEventListener(THEME_CHANGE_EVENT, notify);
    return () => {
        query.removeEventListener("change", notify);
        removeEventListener("storage", notify);
        removeEventListener(THEME_CHANGE_EVENT, notify);
    };
};
