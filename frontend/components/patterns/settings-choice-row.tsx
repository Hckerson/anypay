"use client";

import { useId, type ReactNode } from "react";
import { SegmentedChoice } from "@/components/patterns/segmented-choice";
import { SettingsRow } from "@/components/patterns/settings-row";
import type { ChoiceOption } from "@/lib/types/settings";

type SettingsChoiceRowProps<Value extends string> = {
    label: string;
    line: ReactNode;
    value: Value;
    options: readonly ChoiceOption<Value>[];
    disabled?: boolean;
    onValueChange: (value: Value) => void;
};

export function SettingsChoiceRow<Value extends string>({ label, line, value, options, disabled, onValueChange }: SettingsChoiceRowProps<Value>) {
    const labelId = useId();
    const lineId = useId();

    return (
        <SettingsRow label={label} line={line} labelId={labelId} lineId={lineId}>
            <SegmentedChoice options={options} value={value} labelledBy={labelId} describedBy={lineId} disabled={disabled} onValueChange={onValueChange} />
        </SettingsRow>
    );
}
