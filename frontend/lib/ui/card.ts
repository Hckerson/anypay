import { cva } from "class-variance-authority";

export const cardVariants = cva(
    [
        "relative flex rounded-card text-card-foreground outline-none",
        "transition-shadow duration-(--durations-normal) ease-(--timing-functions-out) motion-reduce:transition-none",
        "[button&,a&]:cursor-pointer [button&,a&]:text-start",
        "[button&,a&]:focus-visible:ring-2 [button&,a&]:focus-visible:ring-ring [button&,a&]:focus-visible:ring-offset-2 [button&,a&]:focus-visible:ring-offset-background",
        "[button&]:disabled:pointer-events-none [button&]:disabled:opacity-38",
    ],
    {
        defaultVariants: { orientation: "vertical", variant: "default" },
        variants: {
            orientation: {
                vertical: "flex-col",
                horizontal: "flex-row items-center gap-4 p-4",
            },
            variant: {
                default: "bg-muted dark:bg-card [button&,a&]:hover:bg-wash-hover",
                elevated: "bg-card shadow-card-elevated [button&,a&]:hover:bg-wash-hover",
                filled: "bg-muted dark:bg-card [button&,a&]:hover:bg-wash-hover",
                outlined: "border border-border bg-background [button&,a&]:hover:bg-muted",
            },
        },
    },
);

export const CARD_MEDIA =
    "relative overflow-hidden rounded-card [&>img,&>video]:size-full [&>img,&>video]:object-cover in-data-[orientation=horizontal]:w-28 in-data-[orientation=horizontal]:shrink-0 in-data-[orientation=horizontal]:self-stretch in-data-[orientation=horizontal]:rounded-2xl";

export const CARD_HEADER =
    "grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 p-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] in-[[data-slot=card]:has(>[data-slot=card-panel])]:pb-2 in-data-[orientation=horizontal]:min-w-0 in-data-[orientation=horizontal]:flex-1 in-data-[orientation=horizontal]:p-0";

export const CARD_TITLE = "font-heading font-semibold tracking-tight in-data-[orientation=horizontal]:text-base";

export const CARD_TITLE_SIZE = { md: "text-h4 leading-6", lg: "text-h3 leading-7" } as const;

export const CARD_DESCRIPTION = "text-muted-foreground text-base leading-5";

export const CARD_ACTION =
    "col-start-2 row-span-2 row-start-1 inline-flex self-start in-data-[orientation=horizontal]:self-center justify-self-end";

export const CARD_PANEL =
    "flex-1 p-6 in-[[data-slot=card]:has(>[data-slot=card-header])]:pt-2 in-[[data-slot=card]:has(>[data-slot=card-footer])]:pb-2";

export const CARD_FOOTER = "flex items-center gap-2 p-6 in-[[data-slot=card]:has(>[data-slot=card-panel])]:pt-2";

export const CARD_FRAME =
    "flex flex-col gap-1 rounded-card bg-muted p-1.5 text-card-foreground *:data-[slot=card]:rounded-cubby-lg *:data-[slot=card]:bg-card *:data-[slot=card]:shadow-none *:data-[slot=card]:transition-none *:last:data-[slot=card]:rounded-b-2xl *:first:data-[slot=card]:rounded-t-2xl *:data-[slot=card]:[button&,a&]:hover:bg-wash-hover *:data-[slot=card]:[button&,a&]:hover:shadow-none";

export const CARD_FRAME_HEADER =
    "grid auto-rows-min grid-rows-[auto_auto] items-center gap-x-4 gap-y-0.5 px-5 py-4 has-data-[slot=card-frame-action]:grid-cols-[1fr_auto]";

export const CARD_FRAME_TITLE = "font-heading font-semibold text-h3 leading-7 tracking-tight";

export const CARD_FRAME_DESCRIPTION = "text-muted-foreground text-base leading-5";

export const CARD_FRAME_ACTION = "col-start-2 row-span-2 row-start-1 inline-flex self-center justify-self-end";

export const CARD_FRAME_PANEL = "flex-1 rounded-2xl bg-card p-6";

export const CARD_FRAME_FOOTER = "flex items-center justify-between px-5 py-3";
