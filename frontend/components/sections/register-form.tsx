"use client";

import Link from "next/link";
import { useActionState, useId, useState } from "react";
import { AuthCard, AuthCardBody, AuthCardDivider, AuthCardFooter } from "@/components/patterns/auth-card";
import { AuthCardProviders } from "@/components/patterns/auth-card-providers";
import { AuthCardVerification } from "@/components/patterns/auth-card-verification";
import { FormCardHeader } from "@/components/patterns/form-card-header";
import { RegisterFields } from "@/components/sections/register-fields";
import { register } from "@/lib/actions/register";
import { AUTH_DIVIDER_SPLIT_LABEL, REGISTER_COPY, VERIFICATION_COPY } from "@/lib/auth/constants";
import { loginHref } from "@/lib/auth/links";
import type { AuthCardVariant, AuthProviderId, RegisterState } from "@/lib/types/auth";
import { AUTH_VERIFICATION_ACTION } from "@/lib/ui/auth-card";

const INITIAL: RegisterState = { values: { fullName: "", email: "", phoneNumber: "" }, message: "", outcome: null, errors: {} };

type RegisterFormProps = { variant?: AuthCardVariant; onProvider?: (provider: AuthProviderId) => void };

export function RegisterForm({ variant = "card", onProvider }: RegisterFormProps) {
    const [state, action, pending] = useActionState(register, INITIAL);
    const [dismissed, setDismissed] = useState<RegisterState | null>(null);
    const titleId = useId();
    const alertId = useId();
    const verifying = state.outcome === "verification" && dismissed !== state;
    const failed = (state.outcome !== null && state.outcome !== "verification") || Object.keys(state.errors).length > 0;

    return (
        <AuthCard
            variant={variant}
            status={pending ? "submitting" : verifying ? "verification" : failed ? "error" : "idle"}
            action={action}
            noValidate
            aria-labelledby={titleId}
            aria-describedby={state.message ? alertId : undefined}
        >
            <FormCardHeader
                titleId={titleId}
                title={verifying ? VERIFICATION_COPY.heading : REGISTER_COPY.heading}
                description={verifying ? VERIFICATION_COPY.description(state.values.email) : REGISTER_COPY.description}
            />
            {verifying ? (
                <AuthCardVerification>
                    <span>{VERIFICATION_COPY.body}</span>
                    <button type="button" className={AUTH_VERIFICATION_ACTION} onClick={() => setDismissed(state)}>
                        {VERIFICATION_COPY.another}
                    </button>
                </AuthCardVerification>
            ) : (
                <AuthCardBody>
                    <AuthCardProviders label={REGISTER_COPY.providers} onProvider={onProvider} />
                    <AuthCardDivider label={REGISTER_COPY.divider} splitLabel={AUTH_DIVIDER_SPLIT_LABEL} />
                    <RegisterFields state={state} alertId={alertId} />
                </AuthCardBody>
            )}
            <AuthCardFooter>
                {REGISTER_COPY.haveAccount} <Link href={loginHref()}>{REGISTER_COPY.signIn}</Link>
            </AuthCardFooter>
        </AuthCard>
    );
}
