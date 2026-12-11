import {
    Alert02Icon,
    AlertDiamondIcon,
    HelpCircleIcon,
    SecurityCheckIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Badge } from "@/components/ui/badge";
import type { SafetyLevel } from "@/lib/contract/schemas";
import { ICON_STROKE_WIDTH } from "@/lib/constants";
import { SAFETY_LABEL, SAFETY_TONE } from "@/lib/pay/picker-constants";
import { safetyOf } from "@/lib/pay/picker";

type SafetyBadgeProps = {
    level: SafetyLevel | null;
    size?: "sm" | "default";
};

const GLYPH = {
    SAFE: SecurityCheckIcon,
    CAUTION: Alert02Icon,
    RISKY: AlertDiamondIcon,
    UNKNOWN: HelpCircleIcon,
} as const satisfies Record<SafetyLevel, unknown>;

export function SafetyBadge({ level, size = "default" }: SafetyBadgeProps) {
    const safety = safetyOf(level);

    return (
        <Badge variant={SAFETY_TONE[safety]} size={size} data-safety={safety}>
            <HugeiconsIcon
                icon={GLYPH[safety]}
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
            />
            {SAFETY_LABEL[safety]}
        </Badge>
    );
}
