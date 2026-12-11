import { Amount } from "@/components/common/amount";
import { Spinner } from "@/components/ui/spinner";
import {
    RadioGroupCard,
    RadioGroupCardAside,
    RadioGroupCardBody,
    RadioGroupCardDescription,
    RadioGroupCardTitle,
} from "@/components/ui/radio-group-card";
import type { PlanResponseDto } from "@/lib/contract/schemas";
import { PLAN_CHOICE } from "@/lib/pay/constants";
import { PICKER_COPY } from "@/lib/pay/picker-constants";

type PlanChoiceRowProps = {
    plan: PlanResponseDto | undefined;
    pending: boolean;
};

export function PlanChoiceRow({ plan, pending }: PlanChoiceRowProps) {
    const short = plan && !plan.payable;

    return (
        <RadioGroupCard
            value={PLAN_CHOICE}
            disabled={!plan?.payable}
            aria-busy={pending || undefined}
        >
            <RadioGroupCardBody>
                <RadioGroupCardTitle>{PICKER_COPY.plan}</RadioGroupCardTitle>
                <RadioGroupCardDescription>
                    {pending ? PICKER_COPY.planChecking : PICKER_COPY.planBody}
                </RadioGroupCardDescription>
                {short ? (
                    <span className="text-caption text-text-secondary flex flex-wrap items-baseline gap-x-1">
                        {PICKER_COPY.planShort}
                        <Amount
                            value={plan.shortUsdcMinor}
                            kind="usdc"
                            size="sm"
                        />
                    </span>
                ) : null}
            </RadioGroupCardBody>
            {pending ? (
                <RadioGroupCardAside>
                    <Spinner size="sm" />
                </RadioGroupCardAside>
            ) : null}
        </RadioGroupCard>
    );
}
