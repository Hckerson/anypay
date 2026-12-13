"use client";

import { ArrowDown01Icon, ArrowUp01Icon, UnfoldMoreIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { NdekoSelectedMark } from "@/components/ui/ndeko-selected-mark";
import { NDEKO_CONTROL, NDEKO_CONTROL_SIZES, NDEKO_ICON_STROKE, type NdekoControlSize } from "@/lib/ui/ndeko";
import {
    NDEKO_MENU_ITEM,
    NDEKO_MENU_LABEL,
    NDEKO_MENU_POPUP,
    NDEKO_MENU_SEPARATOR,
    NDEKO_SELECT_INDICATOR,
    NDEKO_SELECT_SCROLL_ARROW,
    NDEKO_SELECT_TRIGGER,
} from "@/lib/ui/ndeko-select";
import { cn } from "@/lib/utils/cn";

type WithClassName<Props> = Omit<Props, "className"> & { className?: string };

const NdekoSelect = SelectPrimitive.Root;

type NdekoSelectTriggerProps = WithClassName<SelectPrimitive.Trigger.Props> & { size?: NdekoControlSize };

function NdekoSelectTrigger({ className, children, size = "default", ...props }: NdekoSelectTriggerProps) {
    return (
        <SelectPrimitive.Trigger data-slot="select-trigger" className={cn(NDEKO_CONTROL, NDEKO_CONTROL_SIZES[size], NDEKO_SELECT_TRIGGER, className)} {...props}>
            {children}
            <SelectPrimitive.Icon className="text-muted-foreground">
                <HugeiconsIcon icon={UnfoldMoreIcon} strokeWidth={NDEKO_ICON_STROKE} aria-hidden="true" className="size-3.5" />
            </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
    );
}

function NdekoSelectValue({ className, ...props }: WithClassName<SelectPrimitive.Value.Props>) {
    return <SelectPrimitive.Value data-slot="select-value" className={cn("flex-1 truncate", className)} {...props} />;
}

type NdekoSelectContentProps = WithClassName<SelectPrimitive.Popup.Props> &
    Pick<SelectPrimitive.Positioner.Props, "side" | "sideOffset" | "align" | "alignItemWithTrigger"> &
    Pick<SelectPrimitive.Portal.Props, "container">;

function NdekoSelectContent({ className, children, side = "bottom", sideOffset = 6, align = "start", alignItemWithTrigger = false, container, ...props }: NdekoSelectContentProps) {
    return (
        <SelectPrimitive.Portal container={container}>
            <SelectPrimitive.Positioner side={side} sideOffset={sideOffset} align={align} alignItemWithTrigger={alignItemWithTrigger} className="z-(--z-indices-popover-panel) outline-none">
                <SelectPrimitive.Popup data-slot="select-content" className={cn(NDEKO_MENU_POPUP, "min-w-(--anchor-width)", className)} {...props}>
                    <SelectPrimitive.ScrollUpArrow className={NDEKO_SELECT_SCROLL_ARROW}>
                        <HugeiconsIcon icon={ArrowUp01Icon} strokeWidth={NDEKO_ICON_STROKE} aria-hidden="true" />
                    </SelectPrimitive.ScrollUpArrow>
                    <SelectPrimitive.List>{children}</SelectPrimitive.List>
                    <SelectPrimitive.ScrollDownArrow className={NDEKO_SELECT_SCROLL_ARROW}>
                        <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={NDEKO_ICON_STROKE} aria-hidden="true" />
                    </SelectPrimitive.ScrollDownArrow>
                </SelectPrimitive.Popup>
            </SelectPrimitive.Positioner>
        </SelectPrimitive.Portal>
    );
}

function NdekoSelectItem({ className, children, ...props }: WithClassName<SelectPrimitive.Item.Props>) {
    return (
        <SelectPrimitive.Item data-slot="select-item" className={cn(NDEKO_MENU_ITEM, "pr-8", className)} {...props}>
            <SelectPrimitive.ItemText className="flex min-w-0 flex-1 items-center gap-2.5 truncate">{children}</SelectPrimitive.ItemText>
            <SelectPrimitive.ItemIndicator className={NDEKO_SELECT_INDICATOR}>
                <NdekoSelectedMark />
            </SelectPrimitive.ItemIndicator>
        </SelectPrimitive.Item>
    );
}

function NdekoSelectGroup(props: SelectPrimitive.Group.Props) {
    return <SelectPrimitive.Group data-slot="select-group" {...props} />;
}

function NdekoSelectLabel({ className, ...props }: WithClassName<SelectPrimitive.GroupLabel.Props>) {
    return <SelectPrimitive.GroupLabel data-slot="select-label" className={cn(NDEKO_MENU_LABEL, className)} {...props} />;
}

function NdekoSelectSeparator({ className, ...props }: WithClassName<SelectPrimitive.Separator.Props>) {
    return <SelectPrimitive.Separator data-slot="select-separator" className={cn(NDEKO_MENU_SEPARATOR, className)} {...props} />;
}

export { NdekoSelect, NdekoSelectContent, NdekoSelectGroup, NdekoSelectItem, NdekoSelectLabel, NdekoSelectSeparator, NdekoSelectTrigger, NdekoSelectValue };
