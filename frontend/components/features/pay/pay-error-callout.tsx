"use client";

import { Button } from "@/components/ui/button";
import { useCountdown } from "@/lib/hooks/use-countdown";
import { PAY_ACTION, type PayAction } from "@/lib/pay/constants";
import type { PayError } from "@/lib/pay/errors";
import { ACTION_LABEL, PAY_COPY } from "@/lib/pay/pay-copy";

type PayErrorCalloutProps = {
    error: PayError;
    waitUntil: number | null;
    onAction: (action: PayAction) => void;
};

export function PayErrorCallout({
    error,
    waitUntil,
    onAction,
}: PayErrorCalloutProps) {
    const { secondsLeft } = useCountdown(
        error.action === PAY_ACTION.wait ? waitUntil : null,
    );
    const waiting = secondsLeft !== null && secondsLeft > 0;

    return (
        <div
            role="alert"
            className="flex flex-col gap-(--gaps-sm) rounded-md bg-error-light p-(--paddings-md) text-error"
        >
            <p className="text-sm font-medium">{error.message}</p>
            {error.fields.length ? (
                <ul className="text-sm">
                    {error.fields.map((field) => (
                        <li key={field.field}>{field.field}</li>
                    ))}
                </ul>
            ) : null}
            <Button
                emphasis="outline"
                tone="neutral"
                size="sm"
                className="self-start"
                disabled={waiting}
                onClick={() => onAction(error.action)}
            >
                {waiting
                    ? `${PAY_COPY.retryIn} ${secondsLeft}${PAY_COPY.seconds}`
                    : ACTION_LABEL[error.action]}
            </Button>
        </div>
    );
}
