"use client";

import Link from "next/link";
import { useId } from "react";
import { Attribution } from "@/components/features/attribution";
import { DustPlan } from "@/components/sections/dust-plan";
import { InvoiceAmountField } from "@/components/sections/invoice-amount-field";
import { Button } from "@/components/ui/button";
import { HOME_ROUTE } from "@/lib/constants";
import type { FxResponseDto } from "@/lib/contract/schemas";
import { usePlanTrial } from "@/lib/hooks/use-plan-trial";
import { formatUsdcAmount } from "@/lib/money";
import { payErrorOf } from "@/lib/pay/errors";
import { PAY_COPY } from "@/lib/pay/pay-copy";
import { PREVIEW_ANCHOR, PREVIEW_PLAN_AMOUNT_ID } from "@/lib/preview/constants";
import { PLAN_TRIAL_COPY } from "@/lib/preview/copy";
import { HB_CARD, HB_CARD_SUB, HB_CARD_TITLE } from "@/lib/ui/hb-crypto";

type PreviewPlanTrialProps = { address: string | null; fxSeed: FxResponseDto | null };

export function PreviewPlanTrial({ address, fxSeed }: PreviewPlanTrialProps) {
    const { form, submit, plan, requested } = usePlanTrial(address, fxSeed);
    const titleId = useId();
    const result = plan.data;
    return (
        <section id={PREVIEW_ANCHOR.plan} aria-labelledby={titleId} className={HB_CARD}>
            <div className="mb-4">
                <h2 id={titleId} className={HB_CARD_TITLE}>
                    {PLAN_TRIAL_COPY.title}
                </h2>
                <p className={HB_CARD_SUB}>{address ? PLAN_TRIAL_COPY.body : PLAN_TRIAL_COPY.needsAddress}</p>
            </div>
            <form
                className="flex flex-col gap-(--gaps-md)"
                aria-busy={plan.isFetching}
                onSubmit={(event) => {
                    event.preventDefault();
                    submit();
                }}
            >
                <InvoiceAmountField form={form} amountId={PREVIEW_PLAN_AMOUNT_ID} />
                <div>
                    <Button type="submit" disabled={!address || plan.isFetching}>
                        {PLAN_TRIAL_COPY.submit}
                    </Button>
                </div>
            </form>
            <div role="status" className="mt-4 flex flex-col gap-(--gaps-md) empty:hidden">
                {requested && plan.isFetching ? <p className="m-0 text-sm text-text-secondary">{PAY_COPY.planning}</p> : null}
                {requested && plan.isError ? <p className="m-0 text-sm text-error">{payErrorOf(plan.error).message ?? PLAN_TRIAL_COPY.error}</p> : null}
                {result ? (
                    <>
                        <p className="m-0 text-sm font-medium">
                            {result.payable ? PLAN_TRIAL_COPY.payable : `${PLAN_TRIAL_COPY.shortBy} ${formatUsdcAmount(result.shortUsdcMinor)}.`}
                        </p>
                        {result.legs.length ? <DustPlan plan={result} /> : null}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <Link href={HOME_ROUTE} className="text-sm font-medium text-primary underline-offset-4 hover:underline">
                                {PLAN_TRIAL_COPY.testBill}
                            </Link>
                            <Attribution source="coingecko" />
                        </div>
                    </>
                ) : null}
            </div>
        </section>
    );
}
