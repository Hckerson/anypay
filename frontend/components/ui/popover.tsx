"use client";

import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { cn } from "@/lib/utils/cn";

type WithClassName<Props> = Omit<Props, "className"> & { className?: string };

function Popover(props: PopoverPrimitive.Root.Props) {
    return <PopoverPrimitive.Root data-slot="popover" {...props} />;
}

function PopoverTrigger(props: PopoverPrimitive.Trigger.Props) {
    return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

const POPOVER_GLIDE =
    "transition-[top,left,right,bottom,transform] duration-(--durations-normal) ease-(--timing-functions-out) data-closed:transition-none data-[instant=trigger-change]:transition-none";

type PopoverContentProps = WithClassName<PopoverPrimitive.Popup.Props> &
    Pick<PopoverPrimitive.Positioner.Props, "side" | "sideOffset" | "align" | "alignOffset"> & {
        glide?: boolean;
    };

function PopoverContent({
    className,
    side = "bottom",
    sideOffset = 6,
    align = "center",
    alignOffset = 0,
    glide = false,
    ...props
}: PopoverContentProps) {
    return (
        <PopoverPrimitive.Portal>
            <PopoverPrimitive.Positioner
                side={side}
                sideOffset={sideOffset}
                align={align}
                alignOffset={alignOffset}
                className={cn("z-(--z-indices-popover-panel)", glide && POPOVER_GLIDE)}
            >
                <PopoverPrimitive.Popup
                    data-slot="popover-content"
                    className={cn("popup-motion w-72 rounded-xl bg-popover p-4 text-popover-foreground shadow-popover text-sm outline-none motion-reduce:data-starting-style:scale-100 motion-reduce:data-ending-style:scale-100", className)}
                    {...props}
                />
            </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
    );
}

function PopoverTitle({ className, ...props }: WithClassName<PopoverPrimitive.Title.Props>) {
    return (
        <PopoverPrimitive.Title
            data-slot="popover-title"
            className={cn("text-label leading-none", className)}
            {...props}
        />
    );
}

function PopoverDescription({ className, ...props }: WithClassName<PopoverPrimitive.Description.Props>) {
    return (
        <PopoverPrimitive.Description
            data-slot="popover-description"
            className={cn("text-sm text-muted-foreground", className)}
            {...props}
        />
    );
}

function PopoverClose(props: PopoverPrimitive.Close.Props) {
    return <PopoverPrimitive.Close data-slot="popover-close" {...props} />;
}

export {
    POPOVER_GLIDE,
    Popover,
    PopoverClose,
    PopoverContent,
    PopoverDescription,
    PopoverTitle,
    PopoverTrigger,
};
