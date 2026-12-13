"use client";

import { SettingsChoiceRow } from "@/components/patterns/settings-choice-row";
import { SettingsPanel } from "@/components/patterns/settings-panel";
import { SettingsSection } from "@/components/patterns/settings-section";
import { SettingsSelectRow } from "@/components/patterns/settings-select-row";
import { TimeSample } from "@/components/features/time-sample";
import { PROFILE_COPY } from "@/lib/settings/profile-copy";
import { LANGUAGES, TIME_FORMATS, TIME_ZONES, WEEK_STARTS } from "@/lib/settings/region";
import type { ProfileField, ProfileValues } from "@/lib/types/settings";

type SettingsRegionPanelProps = {
    draft: ProfileValues;
    animatesIn: boolean;
    onChange: <Field extends ProfileField>(field: Field, value: ProfileValues[Field]) => void;
};

export function SettingsRegionPanel({ draft, animatesIn, onChange }: SettingsRegionPanelProps) {
    return (
        <SettingsPanel value="region" animatesIn={animatesIn}>
            <SettingsSection title={PROFILE_COPY.regionTitle} line={PROFILE_COPY.regionLine}>
                <SettingsSelectRow label={PROFILE_COPY.language} line={PROFILE_COPY.languageLine} value={draft.language} options={LANGUAGES} onValueChange={(language) => onChange("language", language)} />
                <SettingsSelectRow label={PROFILE_COPY.timeZone} line={PROFILE_COPY.timeZoneLine} value={draft.timeZone} options={TIME_ZONES} onValueChange={(timeZone) => onChange("timeZone", timeZone)} />
                <SettingsChoiceRow label={PROFILE_COPY.weekStart} line={PROFILE_COPY.weekStartLine} value={draft.weekStart} options={WEEK_STARTS} onValueChange={(weekStart) => onChange("weekStart", weekStart)} />
                <SettingsChoiceRow label={PROFILE_COPY.timeFormat} line={<TimeSample format={draft.timeFormat} />} value={draft.timeFormat} options={TIME_FORMATS} onValueChange={(timeFormat) => onChange("timeFormat", timeFormat)} />
            </SettingsSection>
        </SettingsPanel>
    );
}
