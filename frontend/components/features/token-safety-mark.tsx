import { Alert02Icon, AlertDiamondIcon, CheckmarkCircle02Icon, HelpCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { SafetyLevel } from "@/lib/contract/schemas";
import { SAFETY_BADGE } from "@/lib/pay/checkout-copy";
import { SAFETY_LABEL, SAFETY_TONE } from "@/lib/pay/picker-constants";
import { SAFETY_INK } from "@/lib/ui/bill-checkout";
import { cn } from "@/lib/utils/cn";

const ICON: Record<SafetyLevel, typeof HelpCircleIcon> = {
    SAFE: CheckmarkCircle02Icon,
    CAUTION: Alert02Icon,
    RISKY: AlertDiamondIcon,
    UNKNOWN: HelpCircleIcon,
};

type TokenSafetyMarkProps = { level: SafetyLevel };

export function TokenSafetyMark({ level }: TokenSafetyMarkProps) {
    return (
        <span className={cn("inline-flex items-center gap-0.5 font-medium", SAFETY_INK[SAFETY_TONE[level]])}>
            <HugeiconsIcon icon={ICON[level]} strokeWidth={2} aria-hidden className="size-3" />
            {SAFETY_BADGE[level]}
            <span className="sr-only">{` (${SAFETY_LABEL[level]})`}</span>
        </span>
    );
}
