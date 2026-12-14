"use client";

import Link from "next/link";
import { useActionState, useEffect, useId, useRef } from "react";
import { AuthCard, AuthCardBody, AuthCardDivider, AuthCardFields, AuthCardFooter, AuthCardOptions } from "@/components/patterns/auth-card";
import { AuthCardProviders } from "@/components/patterns/auth-card-providers";
import { ErrorSummary } from "@/components/patterns/error-summary";
import { FormCardAlert } from "@/components/patterns/form-card-alert";
import { FormCardHeader } from "@/components/patterns/form-card-header";
import { FormCardSubmit } from "@/components/patterns/form-card-submit";
import { PasswordField } from "@/components/patterns/password-field";
import { TextField } from "@/components/patterns/text-field";
import { signIn } from "@/lib/actions/sign-in";
import {
    AUTH_DIVIDER_SPLIT_LABEL,
    NEXT_PARAM,
    REMEMBER_FIELD,
    SIGN_IN_COPY,
    SIGN_IN_DESCRIPTION,
    SIGN_IN_FIELDS,
    SIGN_IN_LABEL,
    SIGN_IN_TITLE,
} from "@/lib/auth/constants";
import { registerHref, summaryItems } from "@/lib/auth/links";
import { FORGOT_PASSWORD_ROUTE } from "@/lib/constants";
import type { AuthCardVariant, AuthProviderId } from "@/lib/types/auth";

type SignInFormProps = {
    next: string;
    email: string;
    variant?: AuthCardVariant;
    onProvider?: (provider: AuthProviderId) => void;
};

export function SignInForm({ next, email, variant = "card", onProvider }: SignInFormProps) {
    const [state, action, pending] = useActionState(signIn, { email, message: "", errors: {} });
    const ids = { email: useId(), password: useId() };
    const titleId = useId();
    const alertId = useId();
    const summaryRef = useRef<HTMLDivElement>(null);
    const items = summaryItems(state.errors, ids);
    const failed = Boolean(state.message) || items.length > 0;

    useEffect(() => {
        if (Object.keys(state.errors).length) summaryRef.current?.focus();
    }, [state]);

    return (
        <AuthCard
            variant={variant}
            status={pending ? "submitting" : failed ? "error" : "idle"}
            action={action}
            noValidate
            aria-labelledby={titleId}
            aria-describedby={state.message ? alertId : undefined}
        >
            <FormCardHeader titleId={titleId} title={SIGN_IN_TITLE} description={SIGN_IN_DESCRIPTION} />
            <AuthCardBody>
                <AuthCardProviders label={SIGN_IN_COPY.providers} onProvider={onProvider} />
                <AuthCardDivider label={SIGN_IN_COPY.divider} splitLabel={AUTH_DIVIDER_SPLIT_LABEL} />
                <AuthCardFields>
                    <input type="hidden" name={NEXT_PARAM} value={next} />
                    <TextField id={ids.email} name="email" required {...SIGN_IN_FIELDS.email} defaultValue={state.email} error={state.errors.email} />
                    <PasswordField
                        id={ids.password}
                        name="password"
                        required
                        label={SIGN_IN_FIELDS.password.label}
                        autoComplete={SIGN_IN_FIELDS.password.autoComplete}
                        error={state.errors.password}
                    />
                    <AuthCardOptions>
                        <label>
                            <input type="checkbox" name={REMEMBER_FIELD} defaultChecked disabled={pending} /> {SIGN_IN_COPY.remember}
                        </label>
                        <Link href={FORGOT_PASSWORD_ROUTE}>{SIGN_IN_COPY.forgot}</Link>
                    </AuthCardOptions>
                    {items.length ? <ErrorSummary ref={summaryRef} items={items} title={SIGN_IN_COPY.summary} /> : null}
                    <FormCardAlert id={alertId} message={state.message} />
                    <FormCardSubmit label={failed ? SIGN_IN_COPY.retry : SIGN_IN_LABEL} busyLabel={SIGN_IN_COPY.submitting} />
                </AuthCardFields>
            </AuthCardBody>
            <AuthCardFooter>
                {SIGN_IN_COPY.newHere} <Link href={registerHref()}>{SIGN_IN_COPY.register}</Link>
            </AuthCardFooter>
        </AuthCard>
    );
}
