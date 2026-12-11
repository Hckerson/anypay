"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { mergeProps } from "@base-ui/react/merge-props";
import { Radio } from "@base-ui/react/radio";
import { useRender } from "@base-ui/react/use-render";
import type { VariantProps } from "class-variance-authority";
import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { RadioGroupCardRamp } from "@/components/ui/radio-group-card-ramp";
import {
    radioCard,
    radioCardParts,
    radioTone,
} from "@/components/ui/radio-group-variants";
import { ICON_STROKE_WIDTH } from "@/lib/constants";
import { cn } from "@/lib/utils/cn";

type PartProps = ComponentProps<"span"> & {
    render?: useRender.ComponentProps<"span">["render"];
};

export interface RadioGroupCardProps
    extends Omit<
        Radio.Root.Props<string>,
        "className" | "color" | "children"
    > {
    appearance?: NonNullable<VariantProps<typeof radioCard>["appearance"]>;
    tone?: NonNullable<VariantProps<typeof radioTone>["tone"]>;
    className?: string;
    style?: CSSProperties;
    children?: ReactNode;
}

export function RadioGroupCard({
    appearance = "outline",
    tone,
    className,
    children,
    ...props
}: RadioGroupCardProps) {
    return (
        <Radio.Root
            data-slot="radio-group-card"
            data-appearance={appearance}
            className={cn(radioTone({ tone }), radioCard({ appearance }), className)}
            {...props}
        >
            {appearance === "dither" ? <RadioGroupCardRamp /> : null}
            <span
                data-slot="radio-group-card-indicator"
                aria-hidden="true"
                className={radioCardParts.dot}
            >
                <span className={radioCardParts.dotFill} />
            </span>
            {children}
        </Radio.Root>
    );
}

export function RadioGroupCardBody({ className, render, ...props }: PartProps) {
    return useRender({
        defaultTagName: "span",
        render,
        props: mergeProps(
            {
                "data-slot": "radio-group-card-body",
                className: cn(radioCardParts.body, className),
            },
            props,
        ),
    });
}

export function RadioGroupCardTitle({
    className,
    render,
    children,
    ...props
}: PartProps) {
    return useRender({
        defaultTagName: "span",
        render,
        props: mergeProps(
            {
                "data-slot": "radio-group-card-title",
                className: cn(radioCardParts.title, className),
                children: (
                    <>
                        {children}
                        <HugeiconsIcon
                            icon={Tick02Icon}
                            strokeWidth={ICON_STROKE_WIDTH}
                            aria-hidden="true"
                            className={radioCardParts.tick}
                        />
                    </>
                ),
            },
            props,
        ),
    });
}

export function RadioGroupCardDescription({
    className,
    render,
    ...props
}: PartProps) {
    return useRender({
        defaultTagName: "span",
        render,
        props: mergeProps(
            {
                "data-slot": "radio-group-card-description",
                className: cn(radioCardParts.description, className),
            },
            props,
        ),
    });
}

export function RadioGroupCardAside({ className, render, ...props }: PartProps) {
    return useRender({
        defaultTagName: "span",
        render,
        props: mergeProps(
            {
                "data-slot": "radio-group-card-aside",
                className: cn(radioCardParts.aside, className),
            },
            props,
        ),
    });
}
