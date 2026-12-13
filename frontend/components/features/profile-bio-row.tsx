"use client";

import { useId } from "react";
import { NdekoTextarea } from "@/components/ui/ndeko-textarea";
import { PROFILE_FIELDS } from "@/lib/settings/constants";
import { PROFILE_COPY } from "@/lib/settings/profile-copy";
import { BIO_ROW, SETTINGS_ROW_LABEL, SETTINGS_ROW_LINE } from "@/lib/ui/settings";

type ProfileBioRowProps = { value: string; line: string; maxLength: number; onValueChange: (value: string) => void };

export function ProfileBioRow({ value, line, maxLength, onValueChange }: ProfileBioRowProps) {
    const fieldId = useId();
    const countId = useId();
    const lineId = useId();

    return (
        <div className={BIO_ROW}>
            <div className="flex items-baseline justify-between gap-3">
                <label htmlFor={fieldId} className={SETTINGS_ROW_LABEL}>
                    {PROFILE_FIELDS.bio.label}
                </label>
                <span id={countId} className="text-caption text-muted-foreground figure">
                    {PROFILE_COPY.count(value.length, maxLength)}
                </span>
            </div>
            <p id={lineId} className={`-mt-1.5 ${SETTINGS_ROW_LINE}`}>
                {line}
            </p>
            <NdekoTextarea id={fieldId} value={value} rows={2} maxLength={maxLength} aria-describedby={`${countId} ${lineId}`} onChange={(event) => onValueChange(event.target.value)} />
        </div>
    );
}
