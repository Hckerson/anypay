"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { useId, useState, type FormEvent } from "react";
import { UserCreateField } from "@/components/features/user-create-field";
import { UserRoleCards } from "@/components/features/user-role-cards";
import { Button } from "@/components/ui/button";
import type { UserResponseDto } from "@/lib/contract/schemas";
import { USERS_CREATE_COPY } from "@/lib/dashboard/users-create-copy";
import { useCreateUser } from "@/lib/hooks/use-create-user";
import type { UserRole } from "@/lib/types/users";
import { DEVL_PRESS } from "@/lib/ui/admin-users";
import { DEVL_ICONS, DEVL_ICON_STROKE } from "@/lib/ui/admin-users-icons";
import { ActionError } from "@/lib/utils/action-error";
import { createUserErrors, createUserFormSchema, type CreateUserErrors, type CreateUserField } from "@/lib/validations/create-user";

const CONFLICT = 409;

type UserCreateFormProps = { onCancel: () => void; onCreated: (user: UserResponseDto) => void };

export function UserCreateForm({ onCancel, onCreated }: UserCreateFormProps) {
    const create = useCreateUser();
    const [role, setRole] = useState<UserRole>("USER");
    const [errors, setErrors] = useState<CreateUserErrors>({});
    const [failure, setFailure] = useState<string | null>(null);
    const roleLabel = useId();
    const copy = USERS_CREATE_COPY;

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const parsed = createUserFormSchema.safeParse({ ...Object.fromEntries(new FormData(event.currentTarget)), role });
        if (!parsed.success) return setErrors(createUserErrors(parsed.error));
        setErrors({});
        setFailure(null);
        create.mutate(parsed.data, {
            onSuccess: onCreated,
            onError: (error) => {
                if (error instanceof ActionError && error.status === CONFLICT) setErrors({ email: copy.exists });
                else setFailure(copy.failed);
            },
        });
    };

    const field = (name: CreateUserField) => ({
        name,
        ...copy.fields[name],
        error: errors[name],
        disabled: create.isPending,
    });

    return (
        <form noValidate className="flex flex-col gap-5" onSubmit={submit}>
            <div className="grid gap-4 @lg:grid-cols-2">
                <UserCreateField {...field("fullName")} placeholder={copy.placeholders.fullName} autoFocus required />
                <UserCreateField {...field("email")} placeholder={copy.placeholders.email} required />
                <UserCreateField {...field("password")} required hint={copy.passwordHint} />
                <UserCreateField {...field("phoneNumber")} placeholder={copy.placeholders.phoneNumber} inputMode="tel" />
            </div>
            <fieldset className="flex flex-col gap-2">
                <legend id={roleLabel} className="mb-2 text-caption font-medium">
                    {copy.role}
                </legend>
                <UserRoleCards value={role} labelId={roleLabel} onChange={setRole} />
            </fieldset>
            <div className="flex flex-wrap items-center justify-between gap-3">
                {failure ? (
                    <span role="alert" className="text-caption text-error">
                        {failure}
                    </span>
                ) : (
                    <span className="text-caption text-muted-foreground tabular-nums">{copy.roleNote[role]}</span>
                )}
                <div className="flex gap-2">
                    <Button className={DEVL_PRESS} size="sm" variant="ghost" onClick={onCancel}>
                        {copy.cancel}
                    </Button>
                    <Button className={DEVL_PRESS} size="sm" type="submit" loading={create.isPending}>
                        <HugeiconsIcon icon={DEVL_ICONS.userAdd} strokeWidth={DEVL_ICON_STROKE} aria-hidden="true" /> {copy.submit}
                    </Button>
                </div>
            </div>
        </form>
    );
}
