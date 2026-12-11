"use client";

import { useId } from "react";
import { PayActions } from "@/components/features/pay/pay-actions";
import { PayStageBody } from "@/components/features/pay/pay-stage-body";
import { QuoteCountdown } from "@/components/features/pay/quote-countdown";
import {
    Card,
    CardAction,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import type { PayFlow } from "@/lib/hooks/use-pay-flow";
import { DESKTOP_ONLY_CLASS } from "@/lib/pay/classes";
import { PAY_ACTION, type PayAction } from "@/lib/pay/constants";
import { ACTION_STAGES, TIMED_STAGES } from "@/lib/pay/flow";
import { PAY_SECTION_TITLE } from "@/lib/pay/pay-copy";
import type { QuoteLine } from "@/lib/pay/quote-lines";
import type { Network } from "@/lib/wallet/config";

type PaySectionProps = {
    flow: PayFlow;
    lines: QuoteLine[];
    network: Network | null;
    onPickAnother: () => void;
};

export function PaySection({
    flow,
    lines,
    network,
    onPickAnother,
}: PaySectionProps) {
    const titleId = useId();

    const act = (action: PayAction) => {
        if (action === PAY_ACTION.pickAnotherToken) onPickAnother();
        else if (action === PAY_ACTION.payOwnFee) flow.payOwnFee();
        else flow.requote();
    };

    return (
        <Card role="region" aria-labelledby={titleId}>
            <CardHeader>
                <CardTitle>
                    <h2 id={titleId}>{PAY_SECTION_TITLE}</h2>
                </CardTitle>
                {TIMED_STAGES.has(flow.stage) ? (
                    <CardAction className={DESKTOP_ONLY_CLASS}>
                        <QuoteCountdown secondsLeft={flow.secondsLeft} />
                    </CardAction>
                ) : null}
            </CardHeader>
            <CardContent>
                <PayStageBody
                    flow={flow}
                    lines={lines}
                    network={network}
                    onAction={act}
                />
            </CardContent>
            {ACTION_STAGES.has(flow.stage) ? (
                <CardFooter className={DESKTOP_ONLY_CLASS}>
                    <PayActions flow={flow} legCount={lines.length} />
                </CardFooter>
            ) : null}
        </Card>
    );
}
