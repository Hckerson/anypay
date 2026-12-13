"use client";

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { createContext, useContext, useRef } from "react";
import { useSegmentedIndicator } from "@/lib/hooks/use-segmented-indicator";
import {
    type SegmentedControlSize,
    segmentedControlIndicatorClass,
    segmentedControlItemVariants,
    segmentedControlVariants,
} from "@/lib/ui/segmented-control";
import { cn } from "@/lib/utils/cn";

export type SegmentedControlProps<Value = string> = {
    indicatorClassName?: string;
    invalid?: boolean;
    size?: SegmentedControlSize;
} & RadioGroupPrimitive.Props<Value>;

type SegmentedControlItemProps<Value = string> = {
    size?: SegmentedControlSize;
} & RadioPrimitive.Root.Props<Value>;

type SegmentedControlContextValue = { size: SegmentedControlSize };

const SegmentedControlContext = createContext<SegmentedControlContextValue>({ size: "default" });

export function SegmentedControl<Value = string>({
    children,
    className,
    indicatorClassName,
    invalid,
    size = "default",
    ...props
}: SegmentedControlProps<Value>) {
    const rootRef = useRef<HTMLDivElement>(null);
    const indicatorRef = useSegmentedIndicator(rootRef);

    return (
        <SegmentedControlContext.Provider value={{ size }}>
            <RadioGroupPrimitive
                className={cn(segmentedControlVariants({ size }), className)}
                aria-invalid={invalid === true ? true : undefined}
                data-invalid={invalid ? "" : undefined}
                data-invalid-shake="owner"
                data-size={size}
                data-slot="segmented-control"
                ref={rootRef}
                {...props}
            >
                {children}
                <span
                    aria-hidden="true"
                    className={cn(segmentedControlIndicatorClass, indicatorClassName)}
                    data-slot="segmented-control-indicator"
                    ref={indicatorRef}
                />
            </RadioGroupPrimitive>
        </SegmentedControlContext.Provider>
    );
}

export function SegmentedControlItem<Value = string>({
    className,
    size: sizeProp,
    ...props
}: SegmentedControlItemProps<Value>) {
    const { size: contextSize } = useContext(SegmentedControlContext);
    const size = sizeProp ?? contextSize;

    return (
        <RadioPrimitive.Root
            className={cn(segmentedControlItemVariants({ size }), className)}
            data-slot="segmented-control-item"
            {...props}
        />
    );
}
