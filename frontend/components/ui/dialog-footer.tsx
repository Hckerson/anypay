"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { DIALOG_FOOTER } from "@/lib/ui/dialog";
import { cn } from "@/lib/utils/cn";

export function DialogFooter({ className, render, ...props }: useRender.ComponentProps<"div">) {
    const defaultProps = { className: cn(DIALOG_FOOTER, className), "data-slot": "dialog-footer" };
    return useRender({ defaultTagName: "div", props: mergeProps<"div">(defaultProps, props), render });
}
