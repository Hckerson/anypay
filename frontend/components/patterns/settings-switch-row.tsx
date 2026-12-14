"use client";

import { useId, type ReactNode } from "react";
import { SettingsRow } from "@/components/patterns/settings-row";
import { NdekoSwitch } from "@/components/ui/ndeko-switch";

type SettingsSwitchRowProps = { label: string; line: ReactNode; checked: boolean; disabled?: boolean; onCheckedChange: (checked: boolean) => void };

export function SettingsSwitchRow({ label, line, checked, disabled, onCheckedChange }: SettingsSwitchRowProps) {
    const labelId = useId();
    const lineId = useId();

    return (
        <SettingsRow label={label} line={line} labelId={labelId} lineId={lineId}>
            <NdekoSwitch checked={checked} disabled={disabled} onCheckedChange={onCheckedChange} aria-labelledby={labelId} aria-describedby={lineId} />
        </SettingsRow>
    );
}
