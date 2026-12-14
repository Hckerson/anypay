"use client";

import { SettingsLoadError } from "@/components/sections/settings-load-error";

export default function SettingsError({ unstable_retry: retry }: { error: Error; unstable_retry: () => void }) {
    return <SettingsLoadError onRetry={retry} />;
}
