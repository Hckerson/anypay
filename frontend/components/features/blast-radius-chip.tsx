import type { ChipTone } from "@/lib/types";
import { CHIP_BASE, CHIP_TONE } from "@/lib/ui/split-allocator";
import { cn } from "@/lib/utils/cn";

type BlastRadiusChipProps = { label: string; tone?: ChipTone; className?: string };

export function BlastRadiusChip({ label, tone = "warning", className }: BlastRadiusChipProps) {
    return (
        <span data-blast-radius={tone} className={cn(CHIP_BASE, CHIP_TONE[tone], className)}>
            {label}
        </span>
    );
}
