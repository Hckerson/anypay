"use client";

import type { ReactNode } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuthCard } from "@/lib/auth/auth-card-context";
import { AUTH_CHECKBOX, AUTH_CONSENT } from "@/lib/ui/auth-card";

type AuthCardConsentProps = { id: string; name: string; invalid: boolean; children: ReactNode };

export function AuthCardConsent({ id, name, invalid, children }: AuthCardConsentProps) {
    const { submitting } = useAuthCard();
    return (
        <label className={AUTH_CONSENT}>
            <Checkbox
                id={id}
                name={name}
                color="primary"
                required
                disabled={submitting}
                aria-invalid={invalid || undefined}
                className={AUTH_CHECKBOX}
            />
            <span>{children}</span>
        </label>
    );
}
