import {
    DARK_CLASS,
    DARK_QUERY,
    DEFAULT_THEME,
    THEMES,
    THEME_CHANGE_EVENT,
    THEME_STORAGE_KEY,
} from "@/lib/theme/constants";

const json = JSON.stringify;

export const themeScript = `(() => {
    const query = matchMedia(${json(DARK_QUERY)});
    const read = () => {
        try {
            const stored = localStorage.getItem(${json(THEME_STORAGE_KEY)});
            return ${json(THEMES)}.includes(stored) ? stored : ${json(DEFAULT_THEME)};
        } catch {
            return ${json(DEFAULT_THEME)};
        }
    };
    const apply = () => {
        const theme = read();
        const dark = theme === "dark" || (theme === "system" && query.matches);
        document.documentElement.classList.toggle(${json(DARK_CLASS)}, dark);
    };
    apply();
    query.addEventListener("change", apply);
    addEventListener("storage", (event) => {
        if (event.key === ${json(THEME_STORAGE_KEY)}) apply();
    });
    addEventListener(${json(THEME_CHANGE_EVENT)}, apply);
})();`;
