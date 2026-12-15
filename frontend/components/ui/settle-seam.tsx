import type { ComponentProps } from "react";
import { SEAM_ROOT, SEAM_SEGMENT, SEAM_SEGMENTS } from "@/lib/ui/settle-seam";
import { cn } from "@/lib/utils/cn";

type SettleSeamProps = ComponentProps<"div"> & { joined?: number; segments?: number };

export function SettleSeam({ joined = 0, segments = SEAM_SEGMENTS, className, ...props }: SettleSeamProps) {
    return (
        <div aria-hidden="true" data-slot="settle-seam" data-closed={joined >= segments ? "" : undefined} className={cn(SEAM_ROOT, className)} {...props}>
            {Array.from({ length: segments }, (_, index) => (
                <span key={index} className={SEAM_SEGMENT} data-joined={index < joined ? "" : undefined} style={{ "--i": index } as React.CSSProperties} />
            ))}
        </div>
    );
}
