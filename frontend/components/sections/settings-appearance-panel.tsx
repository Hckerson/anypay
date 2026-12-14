"use client";

import { SettingsChoiceRow } from "@/components/patterns/settings-choice-row";
import { SettingsPanel } from "@/components/patterns/settings-panel";
import { SettingsSection } from "@/components/patterns/settings-section";
import { useTheme } from "@/lib/hooks/use-theme";
import { APPEARANCE_SECTION, THEME_OPTIONS, THEME_ROW } from "@/lib/settings/constants";

export function SettingsAppearancePanel({ animatesIn }: { animatesIn: boolean }) {
    const [theme, setTheme] = useTheme();

    return (
        <SettingsPanel value="appearance" animatesIn={animatesIn}>
            <SettingsSection title={APPEARANCE_SECTION.title} line={APPEARANCE_SECTION.description}>
                <SettingsChoiceRow label={THEME_ROW.label} line={THEME_ROW.description} value={theme} options={THEME_OPTIONS} onValueChange={setTheme} />
            </SettingsSection>
        </SettingsPanel>
    );
}
