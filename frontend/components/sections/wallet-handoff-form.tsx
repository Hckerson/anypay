"use client";

import { useId, useState, type FormEvent } from "react";
import { HANDOFF_COPY, HANDOFF_MIN_DIGITS } from "@/lib/pay/checkout-copy";
import { HANDOFF_FORM, HANDOFF_INPUT, HANDOFF_MSG, HANDOFF_SEND } from "@/lib/ui/wallet-handoff";

const NON_DIGIT = /\D/g;
const LAST_DIGITS = 4;

export function WalletHandoffForm({ onSend }: { onSend?: (phone: string) => void }) {
    const uid = useId();
    const [phone, setPhone] = useState("");
    const [sent, setSent] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const digits = phone.replace(NON_DIGIT, "");
        if (digits.length < HANDOFF_MIN_DIGITS) {
            setError(HANDOFF_COPY.invalid);
            setSent(null);
            return;
        }
        setError(null);
        setSent(digits.slice(-LAST_DIGITS));
        onSend?.(phone.trim());
    };

    return (
        <>
            <form className={HANDOFF_FORM} onSubmit={submit} noValidate>
                <label htmlFor={`${uid}-phone`} className="sr-only">
                    {HANDOFF_COPY.phoneLabel}
                </label>
                <input
                    id={`${uid}-phone`}
                    className={HANDOFF_INPUT}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder={HANDOFF_COPY.placeholder}
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={`${uid}-msg`}
                />
                <button type="submit" className={HANDOFF_SEND}>
                    {HANDOFF_COPY.send}
                </button>
            </form>
            <p id={`${uid}-msg`} className={HANDOFF_MSG} data-ok={sent ? "true" : "false"} aria-live="polite">
                {error ?? (sent ? HANDOFF_COPY.sent(sent) : HANDOFF_COPY.privacy)}
            </p>
        </>
    );
}
