"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type * as React from "react";

import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils/cn";

export function DialogPanel({
    className,
    scrollFade = true,
    render,
    ...props
}: useRender.ComponentProps<"div"> & {
    scrollFade?: boolean;
}): React.ReactElement {
    const defaultProps = {
        className: cn(
            "p-lg in-[[data-slot=dialog-popup]:has([data-slot=dialog-header])]:pt-1 in-[[data-slot=dialog-popup]:has([data-slot=dialog-footer]:not(.border-t))]:pb-1",
            className,
        ),
        "data-slot": "dialog-panel",
    };
    const content = useRender({
        defaultTagName: "div",
        props: mergeProps<"div">(defaultProps, props),
        render,
    });

    return (
        <ScrollArea overscrollContain scrollFade={scrollFade}>
            {content}
        </ScrollArea>
    );
}
