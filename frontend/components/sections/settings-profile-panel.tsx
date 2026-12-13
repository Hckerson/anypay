"use client";

import { SettingsPanel } from "@/components/patterns/settings-panel";
import { SettingsSection } from "@/components/patterns/settings-section";
import { SettingsTextRow } from "@/components/patterns/settings-text-row";
import { ProfileBioRow } from "@/components/features/profile-bio-row";
import { ProfilePhotoRow } from "@/components/features/profile-photo-row";
import { BIO_MAX, PROFILE_FIELDS, PROFILE_SECTION } from "@/lib/settings/constants";
import { PROFILE_COPY } from "@/lib/settings/profile-copy";
import { pageAddressOf, unsetLineOf } from "@/lib/settings/profile-form";
import { NAME_MAX_LENGTH, USERNAME_MAX_LENGTH } from "@/lib/settings/region";
import type { ProfileErrors, ProfileField, ProfileValues } from "@/lib/types/settings";

type SettingsProfilePanelProps = {
    draft: ProfileValues;
    saved: ProfileValues;
    errors: ProfileErrors;
    seed: string;
    photoError: string | null;
    animatesIn: boolean;
    onPhotoError: (error: string | null) => void;
    onChange: <Field extends ProfileField>(field: Field, value: ProfileValues[Field]) => void;
};

export function SettingsProfilePanel({ draft, saved, errors, seed, photoError, animatesIn, onPhotoError, onChange }: SettingsProfilePanelProps) {
    return (
        <SettingsPanel value="profile" animatesIn={animatesIn}>
            <SettingsSection title={PROFILE_SECTION.title} line={PROFILE_COPY.profileLine}>
                <ProfilePhotoRow photo={draft.photo} seed={seed} error={photoError ?? errors.photo ?? null} onPhotoChange={(photo) => onChange("photo", photo)} onError={onPhotoError} />
                <SettingsTextRow
                    inputId="profile-name"
                    label={PROFILE_FIELDS.fullName.label}
                    line={PROFILE_COPY.nameLine}
                    value={draft.name}
                    error={errors.name}
                    autoComplete={PROFILE_FIELDS.fullName.autoComplete}
                    maxLength={NAME_MAX_LENGTH}
                    onValueChange={(name) => onChange("name", name)}
                />
                <SettingsTextRow
                    inputId="profile-username"
                    label={PROFILE_COPY.username}
                    line={pageAddressOf(draft.username)}
                    value={draft.username}
                    error={errors.username}
                    autoComplete="username"
                    maxLength={USERNAME_MAX_LENGTH}
                    onValueChange={(username) => onChange("username", username.toLowerCase())}
                />
                <SettingsTextRow
                    inputId="profile-title"
                    label={PROFILE_COPY.titleLabel}
                    line={PROFILE_COPY.titleLine}
                    value={draft.title}
                    autoComplete="organization-title"
                    maxLength={NAME_MAX_LENGTH}
                    onValueChange={(title) => onChange("title", title)}
                />
                <ProfileBioRow value={draft.bio} line={unsetLineOf(saved.bio, PROFILE_FIELDS.bio.hint)} maxLength={BIO_MAX} onValueChange={(bio) => onChange("bio", bio)} />
            </SettingsSection>
        </SettingsPanel>
    );
}
