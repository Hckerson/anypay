"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import type { VariantProps } from "class-variance-authority";
import type { CSSProperties } from "react";
import {
    RadioGroupCard,
    RadioGroupCardAside,
    RadioGroupCardBody,
    RadioGroupCardDescription,
    RadioGroupCardTitle,
} from "@/components/ui/radio-group-card";
import {
    radioGroupClass,
    radioIndicatorClass,
    radioItem,
    radioTone,
} from "@/components/ui/radio-group-variants";
import { cn } from "@/lib/utils/cn";

export interface RadioGroupProps
    extends Omit<BaseRadioGroup.Props<string>, "className"> {
    orientation?: "vertical" | "horizontal";
    className?: string;
}

interface RadioGroupItemProps
    extends Omit<Radio.Root.Props<string>, "className" | "color"> {
    size?: NonNullable<VariantProps<typeof radioItem>["size"]>;
    tone?: NonNullable<VariantProps<typeof radioTone>["tone"]>;
    label?: string;
    className?: string;
    style?: CSSProperties;
}

function RadioGroupRoot({
    orientation = "vertical",
    className,
    ...props
}: RadioGroupProps) {
    return (
        <BaseRadioGroup
            data-slot="radio-group"
            data-orientation={orientation}
            aria-orientation={orientation}
            className={cn(radioGroupClass, className)}
            {...props}
        />
    );
}

export function RadioGroupItem({
    size = "md",
    tone,
    label,
    className,
    ...props
}: RadioGroupItemProps) {
    return (
        <Radio.Root
            data-slot="radio-group-item"
            data-size={size}
            aria-label={label}
            className={cn(radioTone({ tone }), radioItem({ size }), className)}
            {...props}
        >
            <Radio.Indicator
                data-slot="radio-group-indicator"
                keepMounted
                className={radioIndicatorClass}
            />
        </Radio.Root>
    );
}

export const RadioGroup = Object.assign(RadioGroupRoot, {
    Item: RadioGroupItem,
    Card: RadioGroupCard,
    CardBody: RadioGroupCardBody,
    CardTitle: RadioGroupCardTitle,
    CardDescription: RadioGroupCardDescription,
    CardAside: RadioGroupCardAside,
});
