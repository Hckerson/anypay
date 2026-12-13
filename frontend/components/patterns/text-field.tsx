"use client";

import type { ReactNode } from "react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input, type InputProps } from "@/components/ui/input";
import { useAuthCard } from "@/lib/auth/auth-card-context";
import { AUTH_CONTROL, AUTH_FIELD, AUTH_LABEL, AUTH_MESSAGE } from "@/lib/ui/auth-card";
import { cn } from "@/lib/utils/cn";

type TextFieldProps = Omit<InputProps, "size" | "className" | "children" | "unstyled" | "id" | "name"> & {
    id: string;
    name: string;
    label: string;
    error?: string;
    description?: ReactNode;
};

export function TextField({ id, label, error, description, disabled, ...props }: TextFieldProps) {
    const { chrome, submitting } = useAuthCard();
    return (
        <Field invalid={Boolean(error)} disabled={disabled || submitting} className={AUTH_FIELD}>
            <FieldLabel className={AUTH_LABEL}>{label}</FieldLabel>
            <Input unstyled id={id} className={cn(AUTH_CONTROL, chrome.control, chrome.controlRadius)} {...props} />
            {description ? <FieldDescription render={<div />}>{description}</FieldDescription> : null}
            {error ? <FieldError match className={AUTH_MESSAGE}>{error}</FieldError> : null}
        </Field>
    );
}
