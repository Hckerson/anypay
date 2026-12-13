"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { SettingsError } from "@/components/patterns/settings-error";
import { SettingsRow } from "@/components/patterns/settings-row";
import { NdekoInput } from "@/components/ui/ndeko-input";
import { SETTINGS_CONTROL_WIDTH } from "@/lib/ui/settings";

type InputProps = Pick<ComponentProps<typeof NdekoInput>, "type" | "autoComplete" | "inputMode" | "placeholder" | "maxLength" | "name" | "required">;

type SettingsTextRowProps = InputProps & {
    label: string;
    line: ReactNode;
    value: string;
    error?: string;
    inputId?: string;
    onValueChange: (value: string) => void;
};

export function SettingsTextRow({ label, line, value, error, inputId, onValueChange, ...inputProps }: SettingsTextRowProps) {
    const generatedId = useId();
    const lineId = useId();
    const errorId = useId();
    const id = inputId ?? generatedId;
    const describedBy = error ? `${errorId} ${lineId}` : lineId;

    return (
        <SettingsRow label={label} line={line} htmlFor={id} lineId={lineId}>
            <NdekoInput
                id={id}
                value={value}
                aria-invalid={Boolean(error)}
                aria-describedby={describedBy}
                onChange={(event) => onValueChange(event.target.value)}
                className={SETTINGS_CONTROL_WIDTH}
                {...inputProps}
            />
            <SettingsError id={errorId} error={error} />
        </SettingsRow>
    );
}
