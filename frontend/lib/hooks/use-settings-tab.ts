"use client";

import { useSearchParams } from "next/navigation";
import { SETTINGS_TAB_PARAM, settingsTabOf, settingsTabSearch } from "@/lib/settings/tabs";
import type { SettingsSectionId } from "@/lib/types/settings";

export function useSettingsTab() {
    const tab = settingsTabOf(useSearchParams().get(SETTINGS_TAB_PARAM));

    function openTab(next: SettingsSectionId) {
        if (next === tab) return;
        window.history.replaceState(window.history.state, "", `${location.pathname}${settingsTabSearch(location.search, next)}${location.hash}`);
    }

    return [tab, openTab] as const;
}
