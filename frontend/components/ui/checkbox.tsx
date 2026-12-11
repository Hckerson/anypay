"use client";

import { MinusSignIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import type { VariantProps } from "class-variance-authority";
import type { CSSProperties } from "react";
import {
    checkboxParts,
    checkboxRoot,
    checkboxTone,
} from "@/components/ui/checkbox-variants";
import { ICON_STROKE_WIDTH } from "@/lib/constants";
import { cn } from "@/lib/utils/cn";

export interface CheckboxProps
    extends Omit<BaseCheckbox.Root.Props, "className" | "color"> {
    size?: NonNullable<VariantProps<typeof checkboxRoot>["size"]>;
    tone?: NonNullable<VariantProps<typeof checkboxTone>["tone"]>;
    label?: string;
    className?: string;
    style?: CSSProperties;
}

interface CheckboxGroupPartProps
    extends Omit<BaseCheckboxGroup.Props, "className"> {
    className?: string;
}

function CheckboxRoot({
    size = "md",
    tone,
    label,
    className,
    ...props
}: CheckboxProps) {
    return (
        <BaseCheckbox.Root
            data-slot="checkbox"
            data-size={size}
            aria-label={label}
            className={cn(checkboxTone({ tone }), checkboxRoot({ size }), className)}
            {...props}
        >
            <BaseCheckbox.Indicator
                data-slot="checkbox-indicator"
                keepMounted
                className={checkboxParts.indicator}
            >
                <HugeiconsIcon
                    icon={Tick02Icon}
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                    className={checkboxParts.tick}
                />
                <HugeiconsIcon
                    icon={MinusSignIcon}
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                    className={checkboxParts.dash}
                />
            </BaseCheckbox.Indicator>
        </BaseCheckbox.Root>
    );
}

export function CheckboxGroup({ className, ...props }: CheckboxGroupPartProps) {
    return (
        <BaseCheckboxGroup
            data-slot="checkbox-group"
            className={cn(checkboxParts.group, className)}
            {...props}
        />
    );
}

export const Checkbox = Object.assign(CheckboxRoot, { Group: CheckboxGroup });
