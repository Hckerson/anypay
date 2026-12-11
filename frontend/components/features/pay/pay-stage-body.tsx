import { Amount } from "@/components/common/amount";
import { LegProgress } from "@/components/features/pay/leg-progress";
import { PayErrorCallout } from "@/components/features/pay/pay-error-callout";
import { QuotePanel } from "@/components/features/pay/quote-panel";
import { Skeleton } from "@/components/ui/skeleton";
import type { PayFlow } from "@/lib/hooks/use-pay-flow";
import type { PayAction } from "@/lib/pay/constants";
import { PAY_STAGE, type PayStage } from "@/lib/pay/flow";
import { FIGURE_LABEL_CLASS, FIGURE_ROW_CLASS } from "@/lib/pay/classes";
import { PAY_COPY } from "@/lib/pay/pay-copy";
import type { QuoteLine } from "@/lib/pay/quote-lines";
import type { Network } from "@/lib/wallet/config";

type PayStageBodyProps = {
    flow: PayFlow;
    lines: QuoteLine[];
    network: Network | null;
    onAction: (action: PayAction) => void;
};

const STATUS_LINE: Partial<Record<PayStage, string>> = {
    [PAY_STAGE.connect]: PAY_COPY.connect,
    [PAY_STAGE.pick]: PAY_COPY.pick,
    [PAY_STAGE.planning]: PAY_COPY.planning,
    [PAY_STAGE.quoting]: PAY_COPY.quoting,
    [PAY_STAGE.notPayable]: PAY_COPY.notPayable,
    [PAY_STAGE.paying]: PAY_COPY.paying,
    [PAY_STAGE.confirming]: PAY_COPY.confirming,
    [PAY_STAGE.partial]: PAY_COPY.partial,
    [PAY_STAGE.paid]: PAY_COPY.paid,
};

const LOADING: ReadonlySet<PayStage> = new Set([
    PAY_STAGE.planning,
    PAY_STAGE.quoting,
]);

const IN_FLIGHT: ReadonlySet<PayStage> = new Set([
    PAY_STAGE.paying,
    PAY_STAGE.confirming,
    PAY_STAGE.partial,
    PAY_STAGE.failed,
    PAY_STAGE.paid,
]);

export function PayStageBody({ flow, lines, network, onAction }: PayStageBodyProps) {
    const { stage } = flow;
    const statusLine = STATUS_LINE[stage];
    const short = flow.plan?.shortUsdcMinor;
    const remaining = flow.status?.remainingMinor;

    return (
        <div className="flex flex-col gap-(--gaps-md)">
            <p role="status" className="text-sm text-text-secondary empty:hidden">
                {statusLine}
            </p>
            {LOADING.has(stage) ? (
                <div aria-hidden className="flex flex-col gap-(--gaps-sm)">
                    <Skeleton className="h-8 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                </div>
            ) : null}
            {stage === PAY_STAGE.notPayable && short ? (
                <div className={FIGURE_ROW_CLASS}>
                    <span className={FIGURE_LABEL_CLASS}>{PAY_COPY.shortBy}</span>
                    <Amount value={short} kind="usdc" />
                </div>
            ) : null}
            {stage === PAY_STAGE.ready || stage === PAY_STAGE.expired ? (
                <QuotePanel
                    lines={lines}
                    sponsored={flow.sponsored}
                    reimbursementUsdcMinor={flow.reimbursementUsdcMinor}
                />
            ) : null}
            {IN_FLIGHT.has(stage) && flow.batch.legs.length ? (
                <LegProgress
                    legs={flow.batch.legs}
                    lines={lines}
                    payments={flow.status?.payments ?? []}
                    network={network}
                />
            ) : null}
            {stage === PAY_STAGE.partial && remaining ? (
                <div className={FIGURE_ROW_CLASS}>
                    <span className={FIGURE_LABEL_CLASS}>{PAY_COPY.remaining}</span>
                    <Amount value={remaining} kind="usdc" />
                </div>
            ) : null}
            {flow.error &&
            (stage === PAY_STAGE.quoteFailed || stage === PAY_STAGE.failed) ? (
                <PayErrorCallout
                    error={flow.error}
                    waitUntil={flow.waitUntil}
                    onAction={onAction}
                />
            ) : null}
        </div>
    );
}
