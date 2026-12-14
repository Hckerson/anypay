import type { PlanResponseDto } from "@/lib/contract/schemas";
import { USDC_DECIMALS } from "@/lib/money";
import { tokenLabel } from "@/lib/pay/picker";
import type { SplitItem } from "@/lib/types";

const toUsd = (minor: string) => Number(minor) / 10 ** USDC_DECIMALS;

export const planShares = (plan: PlanResponseDto): { items: SplitItem[]; value: Record<string, number>; total: number } => ({
    items: plan.legs.map((leg) => ({ id: leg.mint, label: tokenLabel(leg.symbol, null, leg.mint) })),
    value: Object.fromEntries(plan.legs.map((leg) => [leg.mint, toUsd(leg.outUsdcMinor)])),
    total: toUsd(plan.targetUsdcMinor),
});
