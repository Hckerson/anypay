import { cn } from "@/lib/utils/cn";
import type { ReactNode } from "react";

export interface BlockBusyProps {
    busy: boolean;
    children: ReactNode;
    className?: string;
    label: string;
}

export function BlockBusy({
    busy,
    children,
    className,
    label,
}: BlockBusyProps) {
    return (
        <>
            <div
                aria-busy={busy}
                inert={busy}
                className={cn(
                    "transition-opacity duration-(--durations-normal) ease-(--timing-functions-out) motion-reduce:transition-none",
                    busy && "opacity-50",
                    className,
                )}
            >
                {children}
            </div>
            <span role="status" className="sr-only">
                {busy ? `${label}…` : ""}
            </span>
        </>
    );
}
