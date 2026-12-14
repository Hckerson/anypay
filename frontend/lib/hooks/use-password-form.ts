"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { announce } from "@/lib/announce";
import { PASSWORD_MIN_LENGTH } from "@/lib/constants";
import { SIGNED_OUT_MESSAGE } from "@/lib/dashboard/constants";
import { useChangePassword } from "@/lib/hooks/use-change-password";
import { CURRENT_PASSWORD_REQUIRED, PASSWORD_MISMATCH, PASSWORD_TOO_SHORT, PASSWORD_UPDATED_MESSAGE } from "@/lib/settings/constants";
import { PROFILE_ERRORS } from "@/lib/settings/profile-copy";
import { SETTINGS_SIGN_IN_AGAIN } from "@/lib/settings/routes";
import type { PasswordField, PasswordValues } from "@/lib/types/settings";
import { ActionError } from "@/lib/utils/action-error";

const EMPTY: PasswordValues = { currentPassword: "", newPassword: "", confirmPassword: "" };

const FIELDS: PasswordField[] = ["currentPassword", "newPassword", "confirmPassword"];

const UNAUTHORIZED = 401;

const errorsOf = (values: PasswordValues): Partial<Record<PasswordField, string>> => ({
    ...(values.currentPassword ? {} : { currentPassword: CURRENT_PASSWORD_REQUIRED }),
    ...(values.newPassword.length >= PASSWORD_MIN_LENGTH ? {} : { newPassword: PASSWORD_TOO_SHORT }),
    ...(values.confirmPassword === values.newPassword ? {} : { confirmPassword: PASSWORD_MISMATCH }),
});

export function usePasswordForm() {
    const router = useRouter();
    const mutation = useChangePassword();
    const [values, setValues] = useState(EMPTY);
    const [errors, setErrors] = useState<Partial<Record<PasswordField, string>>>({});
    const [outcome, setOutcome] = useState<{ ok: boolean; message: string } | null>(null);
    const isDirty = FIELDS.some((field) => values[field].length > 0);

    function change(field: PasswordField, value: string) {
        setValues((previous) => ({ ...previous, [field]: value }));
        setErrors((previous) => ({ ...previous, [field]: undefined }));
        setOutcome(null);
    }

    function fail(message: string) {
        setOutcome({ ok: false, message });
        announce(message, "assertive");
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const found = errorsOf(values);
        setErrors(found);
        const first = FIELDS.find((field) => found[field]);
        if (first) return document.getElementById(`password-${first}`)?.focus();
        try {
            await mutation.mutateAsync({ currentPassword: values.currentPassword, newPassword: values.newPassword });
            setValues(EMPTY);
            setOutcome({ ok: true, message: PASSWORD_UPDATED_MESSAGE });
            announce(PASSWORD_UPDATED_MESSAGE);
        } catch (error) {
            if (!(error instanceof ActionError)) return fail(PROFILE_ERRORS.saveFailed);
            if (error.status !== UNAUTHORIZED) return fail(error.message);
            fail(SIGNED_OUT_MESSAGE);
            router.replace(SETTINGS_SIGN_IN_AGAIN);
        }
    }

    return { values, errors, outcome, isDirty, isPending: mutation.isPending, change, submit };
}
