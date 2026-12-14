import { HugeiconsIcon } from "@hugeicons/react";
import { fmtPercent } from "@/lib/preview/format";
import { HB_NUM, HB_PILL, HB_PILL_TONE } from "@/lib/ui/hb-crypto";
import { HB_ICON, HB_STROKE } from "@/lib/ui/hb-crypto-icons";
import { cn } from "@/lib/utils/cn";

type HbChangePillProps = { value: number | null };

export function HbChangePill({ value }: HbChangePillProps) {
    if (value === null) return <span className={cn(HB_PILL, HB_NUM, "text-muted-foreground")}>–</span>;
    const up = value >= 0;
    return (
        <span className={cn(HB_PILL, HB_NUM, HB_PILL_TONE[up ? "up" : "down"])}>
            <HugeiconsIcon icon={up ? HB_ICON.up : HB_ICON.down} strokeWidth={HB_STROKE} aria-hidden className="size-2.75" />
            <span className="sr-only">{up ? "up " : "down "}</span>
            {fmtPercent(value)}
        </span>
    );
}
