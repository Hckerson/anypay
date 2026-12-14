"use client";

import { useId, type ReactNode } from "react";
import { SettingsRow } from "@/components/patterns/settings-row";
import { NdekoSelect, NdekoSelectContent, NdekoSelectItem, NdekoSelectTrigger, NdekoSelectValue } from "@/components/ui/ndeko-select";
import type { ChoiceOption } from "@/lib/types/settings";
import { MAIN_CONTAINER } from "@/lib/ui/main-container";
import { SETTINGS_CONTROL_WIDTH } from "@/lib/ui/settings";

type SettingsSelectRowProps = {
    label: string;
    line: ReactNode;
    value: string;
    options: ChoiceOption<string>[];
    disabled?: boolean;
    onValueChange: (value: string) => void;
};

export function SettingsSelectRow({ label, line, value, options, disabled, onValueChange }: SettingsSelectRowProps) {
    const labelId = useId();

    function changeValue(nextValue: unknown) {
        const option = options.find((candidate) => candidate.value === nextValue);
        if (option) onValueChange(option.value);
    }

    return (
        <SettingsRow label={label} line={line} labelId={labelId}>
            <NdekoSelect items={options} value={value} disabled={disabled} onValueChange={changeValue}>
                <NdekoSelectTrigger aria-labelledby={labelId} className={SETTINGS_CONTROL_WIDTH}>
                    <NdekoSelectValue />
                </NdekoSelectTrigger>
                <NdekoSelectContent align="end" container={MAIN_CONTAINER}>
                    {options.map((option) => (
                        <NdekoSelectItem key={option.value} value={option.value}>
                            {option.label}
                        </NdekoSelectItem>
                    ))}
                </NdekoSelectContent>
            </NdekoSelect>
        </SettingsRow>
    );
}
