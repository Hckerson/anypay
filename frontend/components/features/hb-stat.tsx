import type { ReactNode } from "react";
import { HB_STAT, HB_STAT_LABEL, HB_STAT_VALUE } from "@/lib/ui/hb-crypto-data";
import { HB_NUM } from "@/lib/ui/hb-crypto";
import { cn } from "@/lib/utils/cn";

type HbStatProps = { label: string; children: ReactNode; tone?: string; title?: string };

export function HbStat({ label, children, tone, title }: HbStatProps) {
    return (
        <div className={HB_STAT} title={title}>
            <span className={HB_STAT_LABEL}>{label}</span>
            <b className={cn(HB_STAT_VALUE, HB_NUM, tone)}>{children}</b>
        </div>
    );
}
