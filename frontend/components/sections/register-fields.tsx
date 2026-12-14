"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { AuthCardConsent } from "@/components/patterns/auth-card-consent";
import { AuthCardFields } from "@/components/patterns/auth-card";
import { ErrorSummary } from "@/components/patterns/error-summary";
import { FormCardAlert } from "@/components/patterns/form-card-alert";
import { FormCardSubmit } from "@/components/patterns/form-card-submit";
import { PasswordField } from "@/components/patterns/password-field";
import { TextField } from "@/components/patterns/text-field";
import { RegisterPasswordGuide } from "@/components/sections/register-password-guide";
import { REGISTER_COPY, REGISTER_FIELDS, TERMS_FIELD } from "@/lib/auth/constants";
import { loginHref, summaryItems } from "@/lib/auth/links";
import { PRIVACY_ROUTE, TERMS_ROUTE } from "@/lib/constants";
import type { RegisterState } from "@/lib/types/auth";

const ALERT_ACTION = { exists: REGISTER_COPY.existsAction, unsigned: REGISTER_COPY.unsignedAction } as const;

type RegisterFieldsProps = { state: RegisterState; alertId: string };

export function RegisterFields({ state, alertId }: RegisterFieldsProps) {
    const [typed, setTyped] = useState({ state, value: "" });
    const password = typed.state === state ? typed.value : "";
    const ids = { fullName: useId(), email: useId(), password: useId(), phoneNumber: useId(), [TERMS_FIELD]: useId() };
    const summaryRef = useRef<HTMLDivElement>(null);
    const items = summaryItems(state.errors, ids);
    const field = (name: "fullName" | "email" | "password" | "phoneNumber") => ({ id: ids[name], name, error: state.errors[name] });
    const alertAction = state.outcome === "exists" || state.outcome === "unsigned" ? ALERT_ACTION[state.outcome] : null;

    useEffect(() => {
        if (Object.keys(state.errors).length) summaryRef.current?.focus();
    }, [state]);

    return (
        <AuthCardFields>
            <TextField {...field("fullName")} {...REGISTER_FIELDS.fullName} required defaultValue={state.values.fullName} />
            <TextField {...field("email")} {...REGISTER_FIELDS.email} required defaultValue={state.values.email} />
            <PasswordField
                {...field("password")}
                required
                label={REGISTER_FIELDS.password.label}
                autoComplete={REGISTER_FIELDS.password.autoComplete}
                onValueChange={(value) => setTyped({ state, value })}
                description={<RegisterPasswordGuide value={password} />}
            />
            <TextField {...field("phoneNumber")} {...REGISTER_FIELDS.phoneNumber} inputMode="tel" defaultValue={state.values.phoneNumber} />
            <AuthCardConsent id={ids[TERMS_FIELD]} name={TERMS_FIELD} invalid={Boolean(state.errors[TERMS_FIELD])}>
                {REGISTER_COPY.consentStart} <Link href={TERMS_ROUTE}>{REGISTER_COPY.terms}</Link> {REGISTER_COPY.consentJoin}{" "}
                <Link href={PRIVACY_ROUTE}>{REGISTER_COPY.privacy}</Link>
                {REGISTER_COPY.consentEnd}
            </AuthCardConsent>
            {items.length ? <ErrorSummary ref={summaryRef} items={items} title={REGISTER_COPY.summary} /> : null}
            <FormCardAlert id={alertId} message={state.outcome === "unsigned" ? `${state.message}. ${REGISTER_COPY.unsigned}` : state.message}>
                {alertAction ? <Link href={loginHref(state.values.email)}>{alertAction}</Link> : null}
            </FormCardAlert>
            <FormCardSubmit label={state.outcome || items.length ? REGISTER_COPY.retry : REGISTER_COPY.submit} busyLabel={REGISTER_COPY.submitting} />
        </AuthCardFields>
    );
}
