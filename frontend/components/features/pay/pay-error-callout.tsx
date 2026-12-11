"use client";

import { Alert } from "@/components/ui/alert";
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
    const isWait = error.action === PAY_ACTION.wait;
    const { secondsLeft } = useCountdown(isWait ? waitUntil : null);
    const waiting = secondsLeft !== null && secondsLeft > 0;
    const label = ACTION_LABEL[error.action];

    return (
        <Alert tone={isWait ? "warning" : "error"}>
            <Alert.Icon />
            <Alert.Title>{error.message}</Alert.Title>
            {error.fields.length ? (
                <Alert.Description>
                    <ul>
                        {error.fields.map((field) => (
                            <li key={field.field}>{field.field}</li>
                        ))}
                    </ul>
                </Alert.Description>
            ) : null}
            <Alert.Actions>
                <Button
                    emphasis="outline"
                    tone="neutral"
                    size="sm"
                    disabled={waiting}
                    onClick={() => onAction(error.action)}
                >
                    {waiting ? (
                        <>
                            <span className="sr-only">{label}</span>
                            <span aria-hidden className="tabular-nums">
                                {`${PAY_COPY.retryIn} ${secondsLeft}${PAY_COPY.seconds}`}
                            </span>
                        </>
                    ) : (
                        label
                    )}
                </Button>
            </Alert.Actions>
        </Alert>
    );
}
