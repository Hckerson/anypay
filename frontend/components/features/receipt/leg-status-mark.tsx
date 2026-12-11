import {
    Alert02Icon,
    Cancel01Icon,
    CheckmarkCircle02Icon,
    Clock01Icon,
    Copy01Icon,
    PieChartIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Badge } from "@/components/ui/badge";
import { ICON_STROKE_WIDTH } from "@/lib/constants";
import type { PaymentStatus } from "@/lib/pay/constants";
import { LEG_STATUS_MARKS } from "@/lib/receipt/constants";
import { cn } from "@/lib/utils/cn";

type LegStatusMarkProps = { status: PaymentStatus };

const LEG_GLYPHS = {
    PENDING: Clock01Icon,
    CONFIRMED: CheckmarkCircle02Icon,
    SHORT: PieChartIcon,
    UNMATCHED: Alert02Icon,
    DUPLICATE: Copy01Icon,
    FAILED: Cancel01Icon,
} as const satisfies Record<PaymentStatus, typeof Clock01Icon>;

export function LegStatusMark({ status }: LegStatusMarkProps) {
    const { tone, label, solid } = LEG_STATUS_MARKS[status];

    return (
        <Badge
            variant={tone}
            size="sm"
            data-status={status}
            className={cn(solid && "bg-error text-text-inverse font-semibold")}
        >
            <HugeiconsIcon
                aria-hidden
                icon={LEG_GLYPHS[status]}
                strokeWidth={ICON_STROKE_WIDTH}
            />
            {label}
        </Badge>
    );
}
