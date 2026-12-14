import type { Metadata } from "next";
import { SettingsView } from "@/components/sections/settings-view";
import { SETTINGS_DESCRIPTION, SETTINGS_TITLE } from "@/lib/settings/constants";
import { loadSettingsUser } from "@/lib/settings/server";

export const metadata: Metadata = { title: SETTINGS_TITLE, description: SETTINGS_DESCRIPTION };

export default async function SettingsPage() {
    const user = await loadSettingsUser();
    return <SettingsView user={user} />;
}
