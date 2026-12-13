"use client";

import { ImageUpIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useId, useRef, type ChangeEvent } from "react";
import { SettingsError } from "@/components/patterns/settings-error";
import { SettingsRow } from "@/components/patterns/settings-row";
import { NdekoAvatar, NdekoAvatarImage } from "@/components/ui/ndeko-avatar";
import { NdekoButton } from "@/components/ui/ndeko-button";
import { PROFILE_COPY } from "@/lib/settings/profile-copy";
import { PHOTO_MAX_BYTES, PHOTO_TYPES } from "@/lib/settings/region";
import { NDEKO_ICON_STROKE } from "@/lib/ui/ndeko";

const photoProblemOf = (file: File) => {
    if (!PHOTO_TYPES.includes(file.type)) return PROFILE_COPY.photoType;
    if (file.size > PHOTO_MAX_BYTES) return PROFILE_COPY.photoSize;
    return null;
};

type ProfilePhotoRowProps = {
    photo: string;
    seed: string;
    error: string | null;
    onPhotoChange: (photo: string) => void;
    onError: (error: string | null) => void;
};

export function ProfilePhotoRow({ photo, seed, error, onPhotoChange, onError }: ProfilePhotoRowProps) {
    const pickerRef = useRef<HTMLInputElement>(null);
    const errorId = useId();
    const hasPhoto = photo.length > 0;

    function pickPhoto(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;
        const problem = photoProblemOf(file);
        onError(problem);
        if (problem) return;
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === "string") onPhotoChange(reader.result);
        };
        reader.readAsDataURL(file);
    }

    function removePhoto() {
        onError(null);
        onPhotoChange("");
    }

    return (
        <SettingsRow label={PROFILE_COPY.photo} line={PROFILE_COPY.photoLine}>
            <div className="flex items-center gap-3">
                <NdekoAvatar className="size-11" seed={seed}>
                    {hasPhoto && <NdekoAvatarImage src={photo} alt="" />}
                </NdekoAvatar>
                <NdekoButton variant="outline" size="sm" aria-describedby={error ? errorId : undefined} onClick={() => pickerRef.current?.click()}>
                    <HugeiconsIcon icon={ImageUpIcon} strokeWidth={NDEKO_ICON_STROKE} aria-hidden="true" />
                    {PROFILE_COPY.uploadPhoto}
                </NdekoButton>
                {hasPhoto && (
                    <NdekoButton variant="ghost" size="sm" onClick={removePhoto}>
                        {PROFILE_COPY.removePhoto}
                    </NdekoButton>
                )}
                <input ref={pickerRef} type="file" accept={PHOTO_TYPES.join(",")} tabIndex={-1} aria-hidden="true" onChange={pickPhoto} className="sr-only" />
            </div>
            <SettingsError id={errorId} error={error} />
        </SettingsRow>
    );
}
