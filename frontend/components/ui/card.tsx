"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { VariantProps } from "class-variance-authority";
import type React from "react";
import { Ripple } from "@/components/ui/ripple";
import {
    CARD_ACTION,
    CARD_DESCRIPTION,
    CARD_FOOTER,
    CARD_FRAME,
    CARD_FRAME_ACTION,
    CARD_FRAME_DESCRIPTION,
    CARD_FRAME_FOOTER,
    CARD_FRAME_HEADER,
    CARD_FRAME_PANEL,
    CARD_FRAME_TITLE,
    CARD_HEADER,
    CARD_MEDIA,
    CARD_PANEL,
    CARD_TITLE,
    CARD_TITLE_SIZE,
    cardVariants,
} from "@/lib/ui/card";
import { cn } from "@/lib/utils/cn";

type CardProps = useRender.ComponentProps<"div"> & {
    variant?: VariantProps<typeof cardVariants>["variant"];
    orientation?: VariantProps<typeof cardVariants>["orientation"];
    ripple?: boolean;
};

function part(slot: string, base: string) {
    return function CardPart({ className, render, ...props }: useRender.ComponentProps<"div">): React.ReactElement {
        const defaultProps = { className: cn(base, className), "data-slot": slot };
        return useRender({ defaultTagName: "div", props: mergeProps<"div">(defaultProps, props), render });
    };
}

export function Card({ className, variant, orientation = "vertical", ripple = false, render, children, ...props }: CardProps): React.ReactElement {
    const defaultProps = {
        children: ripple ? (
            <>
                {children}
                <Ripple />
            </>
        ) : (
            children
        ),
        className: cn(cardVariants({ orientation, variant }), className),
        "data-orientation": orientation,
        "data-slot": "card",
    };
    return useRender({ defaultTagName: "div", props: mergeProps<"div">(defaultProps, props), render });
}

export function CardTitle({ className, size = "md", render, ...props }: useRender.ComponentProps<"div"> & { size?: "md" | "lg" }): React.ReactElement {
    const defaultProps = { className: cn(CARD_TITLE, CARD_TITLE_SIZE[size], className), "data-slot": "card-title" };
    return useRender({ defaultTagName: "div", props: mergeProps<"div">(defaultProps, props), render });
}

export const CardMedia = part("card-media", CARD_MEDIA);
export const CardHeader = part("card-header", CARD_HEADER);
export const CardDescription = part("card-description", CARD_DESCRIPTION);
export const CardAction = part("card-action", CARD_ACTION);
export const CardPanel = part("card-panel", CARD_PANEL);
export const CardFooter = part("card-footer", CARD_FOOTER);
export const CardFrame = part("card-frame", CARD_FRAME);
export const CardFrameHeader = part("card-frame-header", CARD_FRAME_HEADER);
export const CardFrameTitle = part("card-frame-title", CARD_FRAME_TITLE);
export const CardFrameDescription = part("card-frame-description", CARD_FRAME_DESCRIPTION);
export const CardFrameAction = part("card-frame-action", CARD_FRAME_ACTION);
export const CardFramePanel = part("card-frame-panel", CARD_FRAME_PANEL);
export const CardFrameFooter = part("card-frame-footer", CARD_FRAME_FOOTER);
export { CardPanel as CardContent, CardFramePanel as CardFrameContent };
