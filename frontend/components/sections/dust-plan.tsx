"use client";

import { SplitAllocator } from "@/components/features/split-allocator";
import type { PlanResponseDto } from "@/lib/contract/schemas";
import { DUST_PLAN_LABEL, SPLIT_LOCALE } from "@/lib/pay/checkout-copy";
import { planShares } from "@/lib/pay/plan-split";

const USD_PREFIX = "$";
const USD_PLACES = 2;

export function DustPlan({ plan }: { plan: PlanResponseDto }) {
    const { items, value, total } = planShares(plan);
    return (
        <SplitAllocator
            items={items}
            label={DUST_PLAN_LABEL}
            total={total}
            precision={USD_PLACES}
            prefix={USD_PREFIX}
            suffix=""
            locale={SPLIT_LOCALE}
            value={value}
            readOnly
        />
    );
}
