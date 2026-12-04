import type { AppTheme } from "@/lib/types/app-shell";
import { IconDeviceDesktop, IconMoon, IconSun } from "@tabler/icons-react";

export const themes = [
    { icon: IconSun, label: "Light", value: "light" },
    { icon: IconMoon, label: "Dark", value: "dark" },
    { icon: IconDeviceDesktop, label: "System", value: "system" },
] as const satisfies readonly {
    icon: typeof IconSun;
    label: string;
    value: AppTheme;
}[];

export function themeIndex(value: AppTheme) {
    return Math.max(
        0,
        themes.findIndex((theme) => theme.value === value),
    );
}

export function pickedTheme(
    target: EventTarget | null,
    value: AppTheme,
): AppTheme {
    const picked =
        target instanceof Element
            ? target.closest<HTMLElement>("[data-app-theme]")?.dataset.appTheme
            : undefined;
    return (
        themes.find((theme) => theme.value === picked)?.value ??
        themes[(themeIndex(value) + 1) % themes.length].value
    );
}

export function themeIconStyle(index: number, position: number) {
    return {
        opacity: position === index ? 1 : 0,
        rotate: `${(index - position) * 120}deg`,
        scale: position === index ? 1 : 0.5,
    };
}
