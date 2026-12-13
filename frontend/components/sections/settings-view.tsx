"use client";

import { SettingsForm } from "@/components/sections/settings-form";
import type { UserResponseDto } from "@/lib/contract/schemas";
import { useLocalPrefs } from "@/lib/hooks/use-local-prefs";

export function SettingsView({ user }: { user: UserResponseDto }) {
    const prefs = useLocalPrefs();
    return <SettingsForm key={prefs ? "browser" : "server"} user={user} prefs={prefs} />;
}
