"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useId, useState, type ComponentProps, type ReactNode } from "react";

import { useAlert } from "@/components/ui/alert-context";
import {
    alertClip,
    alertDetails,
    alertFold,
    alertFoldState,
} from "@/components/ui/alert-variants";
import { ICON_STROKE_WIDTH } from "@/lib/constants";
import { cn } from "@/lib/utils/cn";

export type AlertDetailsProps = Omit<ComponentProps<"div">, "title"> & {
    label: ReactNode;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    render?: useRender.ComponentProps<"div">["render"];
};

export function AlertDetails({
    label,
    open,
    defaultOpen = false,
    onOpenChange,
    className,
    children,
    render,
    ...props
}: AlertDetailsProps) {
    useAlert("Alert.Details");
    const [internalOpen, setInternalOpen] = useState(defaultOpen);
    const expanded = open ?? internalOpen;
    const listId = useId();

    const toggle = () => {
        if (open === undefined) setInternalOpen(!expanded);
        onOpenChange?.(!expanded);
    };

    return useRender({
        defaultTagName: "div",
        render,
        props: mergeProps(
            {
                "data-slot": "alert-details",
                "data-open": expanded ? "" : undefined,
                className: cn(alertDetails.root, className),
                children: (
                    <>
                        <button
                            type="button"
                            aria-expanded={expanded}
                            aria-controls={listId}
                            onClick={toggle}
                            className={alertDetails.toggle}
                        >
                            {label}
                            <HugeiconsIcon
                                icon={ArrowDown01Icon}
                                strokeWidth={ICON_STROKE_WIDTH}
                                aria-hidden="true"
                                className={cn(
                                    alertDetails.chevron,
                                    expanded && "rotate-180",
                                )}
                            />
                        </button>
                        <div
                            className={cn(
                                alertFold,
                                expanded
                                    ? alertFoldState.open
                                    : alertFoldState.closed,
                            )}
                        >
                            <div className={alertClip} inert={!expanded}>
                                <ul id={listId} className={alertDetails.list}>
                                    {children}
                                </ul>
                            </div>
                        </div>
                    </>
                ),
            },
            props,
        ),
    });
}
