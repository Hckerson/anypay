"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { DIALOG_HEADER } from "@/lib/ui/dialog";
import { cn } from "@/lib/utils/cn";

export function DialogHeader({ className, render, ...props }: useRender.ComponentProps<"div">) {
    const defaultProps = { className: cn(DIALOG_HEADER, className), "data-slot": "dialog-header" };
    return useRender({ defaultTagName: "div", props: mergeProps<"div">(defaultProps, props), render });
}
