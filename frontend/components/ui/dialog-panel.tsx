"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { DIALOG_PANEL } from "@/lib/ui/dialog";
import { cn } from "@/lib/utils/cn";

export function DialogPanel({ className, render, ...props }: useRender.ComponentProps<"div">) {
    const defaultProps = { className: cn(DIALOG_PANEL, className), "data-slot": "dialog-panel" };
    return useRender({ defaultTagName: "div", props: mergeProps<"div">(defaultProps, props), render });
}
