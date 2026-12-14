"use client";

import { SettingsPanel } from "@/components/patterns/settings-panel";
import { SettingsSwitchRow } from "@/components/patterns/settings-switch-row";
import { SettingsSection } from "@/components/patterns/settings-section";
import { SettingsTextRow } from "@/components/patterns/settings-text-row";
import { PROFILE_FIELDS } from "@/lib/settings/constants";
import { PROFILE_COPY } from "@/lib/settings/profile-copy";
import { emailLineOf, unsetLineOf } from "@/lib/settings/profile-form";
import type { ProfileErrors, ProfileField, ProfileValues } from "@/lib/types/settings";

type SettingsContactPanelProps = {
    draft: ProfileValues;
    saved: ProfileValues;
    errors: ProfileErrors;
    animatesIn: boolean;
    onChange: <Field extends ProfileField>(field: Field, value: ProfileValues[Field]) => void;
};

export function SettingsContactPanel({ draft, saved, errors, animatesIn, onChange }: SettingsContactPanelProps) {
    return (
        <SettingsPanel value="contact" animatesIn={animatesIn}>
            <SettingsSection title={PROFILE_COPY.contactTitle} line={PROFILE_COPY.contactLine}>
                <SettingsTextRow
                    inputId="profile-email"
                    type={PROFILE_FIELDS.email.type}
                    label={PROFILE_FIELDS.email.label}
                    line={emailLineOf(draft.email !== saved.email)}
                    value={draft.email}
                    error={errors.email}
                    autoComplete={PROFILE_FIELDS.email.autoComplete}
                    onValueChange={(email) => onChange("email", email)}
                />
                <SettingsTextRow
                    inputId="profile-phone"
                    type={PROFILE_FIELDS.phoneNumber.type}
                    inputMode="tel"
                    label={PROFILE_FIELDS.phoneNumber.label}
                    line={unsetLineOf(saved.phone, PROFILE_COPY.phoneLine)}
                    placeholder={PROFILE_COPY.phonePlaceholder}
                    value={draft.phone}
                    error={errors.phone}
                    autoComplete={PROFILE_FIELDS.phoneNumber.autoComplete}
                    onValueChange={(phone) => onChange("phone", phone)}
                />
                <SettingsSwitchRow label={PROFILE_COPY.showEmail} line={PROFILE_COPY.showEmailLine} checked={draft.showEmail} onCheckedChange={(showEmail) => onChange("showEmail", showEmail)} />
            </SettingsSection>
        </SettingsPanel>
    );
}
