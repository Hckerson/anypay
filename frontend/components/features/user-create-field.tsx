"use client";

import { Field as BaseField } from "@base-ui/react/field";
import type { ComponentProps, ReactNode } from "react";
import { DEVL_FIELD_BOX, DEVL_FIELD_INPUT } from "@/lib/ui/admin-users";

type UserCreateFieldProps = Omit<ComponentProps<"input">, "className"> & { label: string; error?: string; hint?: ReactNode };

export function UserCreateField({ label, error, hint, ...input }: UserCreateFieldProps) {
    return (
        <BaseField.Root invalid={Boolean(error)} className="flex flex-col gap-2">
            <BaseField.Label className="text-caption font-medium">{label}</BaseField.Label>
            <div className={DEVL_FIELD_BOX}>
                <BaseField.Control className={DEVL_FIELD_INPUT} {...input} />
            </div>
            {error ? (
                <BaseField.Error match className="text-caption text-error">
                    {error}
                </BaseField.Error>
            ) : hint ? (
                <BaseField.Description className="text-caption text-muted-foreground">{hint}</BaseField.Description>
            ) : null}
        </BaseField.Root>
    );
}
