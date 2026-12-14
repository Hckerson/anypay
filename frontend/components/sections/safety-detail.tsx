"use client";

import { Callout } from "@/components/features/callout";
import { Button } from "@/components/ui/button";
import type { TokenSafetyResponseDto } from "@/lib/contract/schemas";
import { SAFETY_CALLOUT_TONE, SAFETY_DETAIL_COPY } from "@/lib/pay/checkout-copy";
import { SAFETY_LABEL, SAFETY_STATE_LABEL } from "@/lib/pay/picker-constants";

type SafetyDetailProps = {
    safety: TokenSafetyResponseDto | undefined;
    pending: boolean;
    failed: boolean;
    onRetry: () => void;
    onBack: () => void;
};

export function SafetyDetail({ safety, pending, failed, onRetry, onBack }: SafetyDetailProps) {
    if (pending) return <Callout live title={SAFETY_STATE_LABEL.checking} />;
    if (failed || !safety) {
        return (
            <Callout
                live
                tone="danger"
                title={SAFETY_STATE_LABEL.failed}
                action={
                    <Button variant="outline" size="xs" onClick={onRetry}>
                        {SAFETY_DETAIL_COPY.retry}
                    </Button>
                }
            />
        );
    }
    const tone = SAFETY_CALLOUT_TONE[safety.level];
    return (
        <div className="flex flex-col gap-(--gaps-sm)">
            <Callout
                tone={tone}
                title={SAFETY_LABEL[safety.level]}
                description={SAFETY_DETAIL_COPY.rules(safety.rulesVersion, safety.source)}
                onDismiss={onBack}
                dismissLabel={SAFETY_DETAIL_COPY.back}
            />
            {safety.reasons.length ? (
                <>
                    <p className="m-0 text-label text-text-secondary">{SAFETY_DETAIL_COPY.reasons(safety.reasons.length)}</p>
                    <ol className="m-0 flex list-none flex-col gap-(--gaps-sm) p-0">
                        {safety.reasons.map((reason) => (
                            <li key={reason.code}>
                                <Callout tone={tone} title={reason.text} description={reason.measured ?? undefined} />
                            </li>
                        ))}
                    </ol>
                </>
            ) : (
                <Callout tone="success" title={SAFETY_DETAIL_COPY.noWarning} />
            )}
        </div>
    );
}
