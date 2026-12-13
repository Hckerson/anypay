"use client";

import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";
import { cn } from "@/lib/utils/cn";

function Collapsible(props: CollapsiblePrimitive.Root.Props) {
    return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />;
}

function CollapsibleTrigger(props: CollapsiblePrimitive.Trigger.Props) {
    return <CollapsiblePrimitive.Trigger data-slot="collapsible-trigger" {...props} />;
}

function CollapsiblePanel({ className, ...props }: CollapsiblePrimitive.Panel.Props) {
    return (
        <CollapsiblePrimitive.Panel
            className={cn(
                "h-(--collapsible-panel-height) overflow-hidden",
                "transition-[height,opacity] duration-(--durations-normal) [transition-timing-function:var(--timing-functions-collapse-spring),var(--timing-functions-out)]",
                "data-ending-style:h-0 data-starting-style:h-0 data-ending-style:opacity-0 data-starting-style:opacity-0",
                "data-ending-style:duration-(--durations-fast) data-ending-style:ease-(--timing-functions-out) motion-reduce:transition-none",
                className,
            )}
            data-slot="collapsible-panel"
            {...props}
        />
    );
}

export { Collapsible, CollapsiblePanel as CollapsibleContent, CollapsiblePanel, CollapsiblePrimitive, CollapsibleTrigger };
