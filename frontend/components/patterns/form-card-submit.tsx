"use client";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useAuthCard } from "@/lib/auth/auth-card-context";
import { AUTH_SUBMIT, AUTH_SUBMIT_SPINNER } from "@/lib/ui/auth-card";
import { cn } from "@/lib/utils/cn";

type FormCardSubmitProps = { label: string; busyLabel: string };

export function FormCardSubmit({ label, busyLabel }: FormCardSubmitProps) {
    const { chrome, submitting } = useAuthCard();
    return (
        <Button type="submit" disabled={submitting} aria-busy={submitting || undefined} className={cn(AUTH_SUBMIT, chrome.control)}>
            {submitting ? <Spinner size="xs" aria-hidden="true" className={AUTH_SUBMIT_SPINNER} /> : null}
            {submitting ? busyLabel : label}
        </Button>
    );
}
