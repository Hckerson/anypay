import { sparkPath } from "@/lib/preview/chart";
import { HB_SPARK, HB_SPARK_PATH } from "@/lib/ui/hb-crypto-table";
import { cn } from "@/lib/utils/cn";

type HbSparkProps = { values: number[]; className?: string; pad?: number };

const W = 100;
const H = 30;
const PAD = 3;

export function HbSpark({ values, className, pad = PAD }: HbSparkProps) {
    return (
        <svg className={cn(HB_SPARK, className)} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
            <path className={HB_SPARK_PATH} d={sparkPath(values, W, H, pad)} />
        </svg>
    );
}
