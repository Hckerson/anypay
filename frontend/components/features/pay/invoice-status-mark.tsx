import {
    Alert02Icon,
    CancelCircleIcon,
    CheckmarkCircle02Icon,
    Clock01Icon,
    HourglassIcon,
    PieChartIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Badge } from "@/components/ui/badge";
import { INVOICE_STATUS_MARKS } from "@/lib/bill/constants";
import { ICON_STROKE_WIDTH } from "@/lib/constants";
import type { InvoiceStatus } from "@/lib/pay/constants";
import { cn } from "@/lib/utils/cn";

type InvoiceStatusMarkProps = {
    status: InvoiceStatus;
    className?: string;
};

const STATUS_GLYPHS = {
    OPEN: Clock01Icon,
    PARTIAL: PieChartIcon,
    PAID: CheckmarkCircle02Icon,
    UNMATCHED: Alert02Icon,
    EXPIRED: HourglassIcon,
    CANCELLED: CancelCircleIcon,
} as const satisfies Record<InvoiceStatus, typeof Clock01Icon>;

export function InvoiceStatusMark({ status, className }: InvoiceStatusMarkProps) {
    const { tone, label } = INVOICE_STATUS_MARKS[status];

    return (
        <Badge
            variant={tone}
            data-status={status}
            className={cn(tone === "error" && "font-semibold", className)}
        >
            <HugeiconsIcon
                aria-hidden
                icon={STATUS_GLYPHS[status]}
                strokeWidth={ICON_STROKE_WIDTH}
            />
            {label}
        </Badge>
    );
}
