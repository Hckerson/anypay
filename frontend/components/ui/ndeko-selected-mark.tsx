import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { ComponentProps } from "react";
import { NDEKO_SELECTED_MARK } from "@/lib/ui/ndeko-select";
import { cn } from "@/lib/utils/cn";

type NdekoSelectedMarkProps = ComponentProps<"span"> & { label?: string };

export function NdekoSelectedMark({ className, label, ...props }: NdekoSelectedMarkProps) {
    return (
        <span data-slot="selected-mark" aria-hidden={!label} className={cn(NDEKO_SELECTED_MARK, className)} {...props}>
            <HugeiconsIcon icon={Tick02Icon} strokeWidth={2.5} aria-hidden="true" className="size-3" />
            {label && <span className="sr-only">{label}</span>}
        </span>
    );
}
