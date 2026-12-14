"use client";

import { Select as SelectPrimitive } from "@base-ui/react/select";
import { HugeiconsIcon } from "@hugeicons/react";
import { ChevronDownIcon, ChevronUpIcon } from "@hugeicons/core-free-icons";
import { ScrollArea, type ScrollAreaProps } from "@/components/ui/scroll-area";
import {
    SELECT_LIST,
    SELECT_POPUP,
    SELECT_POSITIONER,
    SELECT_SCROLL,
    SELECT_SCROLL_CONTENT,
    SELECT_SCROLL_DOWN,
    SELECT_SCROLL_UP,
} from "@/lib/ui/select-styles";
import { cn } from "@/lib/utils/cn";

type SelectContentProps = Omit<SelectPrimitive.Positioner.Props, "render" | "className"> &
    Pick<ScrollAreaProps, "fadeEdges" | "scrollbarGutter" | "persistScrollbar" | "hideScrollbar" | "nativeScroll"> & {
    className?: string;
    size?: "default" | "sm";
};

export function SelectContent({
    className,
    sideOffset = 4,
    alignItemWithTrigger = false,
    nativeScroll = false,
    fadeEdges = true,
    scrollbarGutter = false,
    persistScrollbar,
    hideScrollbar,
    size,
    children,
    ...props
}: SelectContentProps) {
    return (
        <SelectPrimitive.Portal data-slot="select-portal">
            <SelectPrimitive.Backdrop data-slot="select-backdrop" />
            <SelectPrimitive.Positioner
                data-slot="select-positioner"
                sideOffset={sideOffset}
                alignItemWithTrigger={alignItemWithTrigger}
                className={SELECT_POSITIONER}
                {...props}
            >
                <SelectPrimitive.Popup data-slot="select-content" data-size={size} className={SELECT_POPUP}>
                    {alignItemWithTrigger && (
                        <SelectPrimitive.ScrollUpArrow data-slot="select-scroll-up-arrow" className={SELECT_SCROLL_UP}>
                            <HugeiconsIcon className="size-icon-sm" strokeWidth={2} icon={ChevronUpIcon} />
                        </SelectPrimitive.ScrollUpArrow>
                    )}
                    <ScrollArea
                        fadeEdges={fadeEdges}
                        scrollbarGutter={scrollbarGutter}
                        persistScrollbar={persistScrollbar}
                        hideScrollbar={hideScrollbar}
                        nativeScroll={nativeScroll}
                        className={cn(SELECT_SCROLL, className)}
                        contentClassName={nativeScroll ? undefined : SELECT_SCROLL_CONTENT}
                    >
                        <SelectPrimitive.List data-slot="select-list" className={SELECT_LIST}>
                            {children}
                        </SelectPrimitive.List>
                    </ScrollArea>
                    {alignItemWithTrigger && (
                        <SelectPrimitive.ScrollDownArrow
                            data-slot="select-scroll-down-arrow"
                            className={SELECT_SCROLL_DOWN}
                        >
                            <HugeiconsIcon className="size-icon-sm" strokeWidth={2} icon={ChevronDownIcon} />
                        </SelectPrimitive.ScrollDownArrow>
                    )}
                </SelectPrimitive.Popup>
            </SelectPrimitive.Positioner>
        </SelectPrimitive.Portal>
    );
}
