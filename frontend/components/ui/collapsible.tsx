"use client";

import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { ICON_STROKE_WIDTH } from "@/lib/constants";
import { cn } from "@/lib/utils/cn";

export type CollapsibleProps = BaseCollapsible.Root.Props;

export function Collapsible(props: CollapsibleProps) {
    return <BaseCollapsible.Root data-slot="collapsible" {...props} />;
}

export function CollapsibleTrigger({
    className,
    children,
    ...props
}: BaseCollapsible.Trigger.Props) {
    return (
        <BaseCollapsible.Trigger
            data-slot="collapsible-trigger"
            className={cn(
                "group/collapsible-trigger inline-flex cursor-pointer items-center gap-(--gaps-xs) rounded-sm text-start text-sm font-medium",
                "text-text-muted transition-colors duration-(--durations-fast) motion-reduce:transition-none",
                "hover:not-data-disabled:text-text data-panel-open:text-text",
                "active:not-data-disabled:bg-wash-active pointer-coarse:min-h-touch-min",
                "data-disabled:cursor-not-allowed data-disabled:opacity-disabled",
                className,
            )}
            {...props}
        >
            {children}
            <HugeiconsIcon
                icon={ArrowDown01Icon}
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
                className={cn(
                    "size-icon-sm shrink-0 transition-transform duration-(--durations-normal) ease-out motion-reduce:transition-none",
                    "group-data-panel-open/collapsible-trigger:rotate-180",
                )}
            />
        </BaseCollapsible.Trigger>
    );
}

export function CollapsiblePanel({
    className,
    ...props
}: BaseCollapsible.Panel.Props) {
    return (
        <BaseCollapsible.Panel
            data-slot="collapsible-panel"
            className={cn(
                "h-(--collapsible-panel-height) overflow-hidden",
                "transition-[height,opacity] duration-(--durations-normal) ease-out motion-reduce:transition-none",
                "data-starting-style:h-0 data-starting-style:opacity-0 data-ending-style:h-0 data-ending-style:opacity-0",
                className,
            )}
            {...props}
        />
    );
}
