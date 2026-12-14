"use client";

import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import { SCROLLBAR_IDLE, SCROLLBAR_THUMB } from "@/lib/ui/scroll-area";
import { cn } from "@/lib/utils/cn";

type ScrollBarProps = Omit<BaseScrollArea.Scrollbar.Props, "className"> & { className?: string; persist?: boolean };

export function ScrollBar({ className, persist = false, ...props }: ScrollBarProps) {
    return (
        <BaseScrollArea.Scrollbar
            data-slot="scroll-area-scrollbar"
            className={cn(
                "m-1 flex select-none",
                !persist && SCROLLBAR_IDLE,
                "data-[orientation=vertical]:w-1.5",
                "data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:flex-col",
                className,
            )}
            {...props}
        >
            <BaseScrollArea.Thumb data-slot="scroll-area-thumb" className={SCROLLBAR_THUMB} />
        </BaseScrollArea.Scrollbar>
    );
}
