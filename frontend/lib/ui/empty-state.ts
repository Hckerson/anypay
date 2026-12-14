import { cva } from "class-variance-authority";

export const EMPTY_STATE_VARIANTS = ["card", "plain", "compact", "page"] as const;

export const EMPTY_STATE_ACTION_EMPHASES = ["primary", "secondary"] as const;

export type EmptyStateVariant = (typeof EMPTY_STATE_VARIANTS)[number];

export type EmptyStateActionEmphasis = (typeof EMPTY_STATE_ACTION_EMPHASES)[number];

export type EmptyStateContextValue = { titleId: string; variant: EmptyStateVariant };

export const emptyStateVariants = cva("w-full min-w-0 text-text", {
    variants: {
        variant: {
            card: "flex flex-col items-center gap-4.5 rounded-card border border-border bg-background-alt px-7 py-8 text-center",
            plain: "flex flex-col items-center gap-4.5 rounded-none bg-transparent px-5 py-7 text-center",
            compact: "flex items-start gap-3 rounded-card border border-border bg-background-alt p-3.5 text-start",
            page: "flex min-h-[400px] flex-wrap items-center justify-center gap-8 rounded-none bg-transparent px-8 py-12 text-start",
        },
    },
});

export const emptyStateMediaVariants = cva("grid shrink-0 place-items-center border border-transparent", {
    variants: {
        variant: {
            card: "size-11 rounded-lg",
            plain: "size-11 rounded-lg",
            compact: "size-9 rounded-lg",
            page: "figure size-40 rounded-none bg-transparent font-mono text-h1 leading-none font-semibold text-text",
        },
    },
    compoundVariants: [
        {
            variant: ["card", "plain", "compact"],
            className:
                "bg-muted text-text-muted shadow-(--shadows-empty-state-media) [&>svg]:size-[42%] [&>svg]:stroke-[1.75]",
        },
    ],
});

export const emptyStateTitleVariants = cva("font-medium tracking-(--letter-spacings-heading) text-balance wrap-anywhere", {
    variants: {
        variant: {
            card: "text-base",
            plain: "text-base",
            compact: "text-label",
            page: "text-h3",
        },
    },
});

export const emptyStateDescriptionVariants = cva("text-pretty text-text-muted wrap-anywhere", {
    variants: {
        variant: {
            card: "text-sm",
            plain: "text-sm",
            compact: "text-caption",
            page: "text-base",
        },
    },
});

export const emptyStateNoteVariants = cva("max-w-[50ch] text-caption text-text-muted wrap-anywhere");

export const emptyStateActionVariants = cva(
    [
        "h-auto gap-1.5 rounded-full py-0 no-underline",
        "transition-[scale,background-color,filter,opacity] duration-(--durations-fast) ease-out",
        "active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100",
        "[&_svg:not([class*='size-'])]:size-3.5",
    ].join(" "),
    {
        variants: {
            variant: {
                card: "min-h-8 px-3.5 text-sm/4",
                plain: "min-h-8 px-3.5 text-sm/4",
                compact: "min-h-7 px-3 text-caption/4",
                page: "min-h-8.5 px-3.5 text-sm/4",
            },
            emphasis: {
                primary: "bg-primary text-text-inverse hover:bg-primary hover:brightness-108",
                secondary: "bg-secondary text-secondary-foreground hover:bg-(--colors-empty-state-secondary-hover)",
            },
        },
    },
);

export const EMPTY_STATE_BUTTON_VARIANT = { primary: "default", secondary: "secondary" } as const;

export const emptyStateLeading = (variant: EmptyStateVariant) => variant === "page" || variant === "compact";
