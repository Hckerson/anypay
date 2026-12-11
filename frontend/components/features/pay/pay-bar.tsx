import { PayActions } from "@/components/features/pay/pay-actions";
import { QuoteCountdown } from "@/components/features/pay/quote-countdown";
import type { PayFlow } from "@/lib/hooks/use-pay-flow";
import { PAY_BAR_CLASS } from "@/lib/pay/classes";
import { ACTION_STAGES, TIMED_STAGES } from "@/lib/pay/flow";

type PayBarProps = { flow: PayFlow; legCount: number };

export function PayBar({ flow, legCount }: PayBarProps) {
    if (!ACTION_STAGES.has(flow.stage)) return null;

    return (
        <div data-slot="pay-bar" className={PAY_BAR_CLASS}>
            {TIMED_STAGES.has(flow.stage) ? (
                <QuoteCountdown secondsLeft={flow.secondsLeft} announces={false} />
            ) : null}
            <PayActions flow={flow} legCount={legCount} />
        </div>
    );
}
