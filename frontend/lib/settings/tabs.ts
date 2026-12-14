import { Globe02Icon, LockIcon, Logout01Icon, Mail01Icon, Sun03Icon, UserIcon } from "@hugeicons/core-free-icons";
import { SETTINGS_TAB_LABELS } from "@/lib/settings/constants";
import type { SettingsSectionId } from "@/lib/types/settings";

export const SETTINGS_TABS_ORDER = [
    { id: "profile", label: SETTINGS_TAB_LABELS.profile, icon: UserIcon },
    { id: "contact", label: SETTINGS_TAB_LABELS.contact, icon: Mail01Icon },
    { id: "region", label: SETTINGS_TAB_LABELS.region, icon: Globe02Icon },
    { id: "password", label: SETTINGS_TAB_LABELS.password, icon: LockIcon },
    { id: "appearance", label: SETTINGS_TAB_LABELS.appearance, icon: Sun03Icon },
    { id: "session", label: SETTINGS_TAB_LABELS.session, icon: Logout01Icon },
] as const satisfies readonly { id: SettingsSectionId; label: string; icon: unknown }[];

export const SETTINGS_TAB_PARAM = "tab";

export const settingsTabOf = (value: string | null): SettingsSectionId =>
    SETTINGS_TABS_ORDER.find((tab) => tab.id === value)?.id ?? "profile";

export const settingsTabSearch = (search: string, id: SettingsSectionId) => {
    const params = new URLSearchParams(search);
    params.set(SETTINGS_TAB_PARAM, id);
    return `?${params.toString()}`;
};
