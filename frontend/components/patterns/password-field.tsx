"use client";

import { ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { type ReactNode, useState } from "react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAuthCard } from "@/lib/auth/auth-card-context";
import { SHOW_PASSWORD_LABEL } from "@/lib/auth/constants";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import {
    AUTH_FIELD,
    AUTH_LABEL,
    AUTH_MESSAGE,
    AUTH_PASSWORD_CONTROL,
    AUTH_TOGGLE,
    AUTH_TOGGLE_ICON,
    AUTH_TOGGLE_ICON_TRAVEL,
} from "@/lib/ui/auth-card";
import { cn } from "@/lib/utils/cn";

type PasswordFieldProps = {
    id: string;
    name: string;
    label: string;
    autoComplete: string;
    error?: string;
    description?: ReactNode;
    disabled?: boolean;
    required?: boolean;
    onValueChange?: (value: string) => void;
};

export function PasswordField({ id, label, error, description, disabled: disabledProp, ...props }: PasswordFieldProps) {
    const { chrome, submitting } = useAuthCard();
    const disabled = disabledProp || submitting;
    const [revealed, setRevealed] = useState(false);
    const reduced = usePrefersReducedMotion();
    const iconClass = cn(AUTH_TOGGLE_ICON, !reduced && AUTH_TOGGLE_ICON_TRAVEL);
    return (
        <Field invalid={Boolean(error)} disabled={disabled} className={AUTH_FIELD}>
            <FieldLabel className={AUTH_LABEL}>{label}</FieldLabel>
            <Input unstyled id={id} type={revealed ? "text" : "password"} className={cn(AUTH_PASSWORD_CONTROL, chrome.control, chrome.controlRadius)} {...props}>
                <button
                    type="button"
                    className={AUTH_TOGGLE}
                    disabled={disabled}
                    aria-label={SHOW_PASSWORD_LABEL}
                    aria-pressed={revealed}
                    aria-controls={id}
                    onClick={() => setRevealed((value) => !value)}
                >
                    <HugeiconsIcon
                        key={revealed ? "hide" : "show"}
                        icon={revealed ? ViewOffSlashIcon : ViewIcon}
                        strokeWidth={1.75}
                        className={iconClass}
                        aria-hidden="true"
                    />
                </button>
            </Input>
            {description ? <FieldDescription render={<div />}>{description}</FieldDescription> : null}
            {error ? <FieldError match className={AUTH_MESSAGE}>{error}</FieldError> : null}
        </Field>
    );
}
