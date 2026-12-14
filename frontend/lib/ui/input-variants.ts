import { cva } from "class-variance-authority";

const FOCUS_RING = "focus-within:ring-2 focus-within:ring-focus";

const INVALID =
    "has-[[aria-invalid=true]]:ring-2 has-[[aria-invalid=true]]:ring-error! data-invalid:ring-2 data-invalid:ring-error!";

const ADDON_INSET =
    "has-[>[data-slot=badge]:first-child]:ps-1 has-[>button:first-child]:ps-1 has-[>[data-slot=badge]:last-child]:pe-1 has-[>button:last-child]:pe-1";

export const inputVariants = cva(
    [
        "group/input relative inline-flex w-full min-w-0 items-center text-text outline-none ring-1 ring-inset ring-border-dark",
        "transition-[box-shadow,background-color] duration-(--durations-hover) ease-(--timing-functions-hover) not-focus-within:hover:ring-text-muted",
        FOCUS_RING,
        INVALID,
        "has-autofill:bg-autofill",
        "has-disabled:pointer-events-none has-disabled:opacity-38 data-disabled:pointer-events-none data-disabled:opacity-38",
        "[&_svg]:shrink-0 [&_svg]:transition-none",
        "[&_button]:transition-none",
        "[&_[data-slot=ripple-hover]]:transition-none!",
        "[&_svg:not(button_*)]:text-text-muted focus-within:[&_svg:not(button_*)]:text-primary",
        "has-[[aria-invalid=true]]:[&_svg:not(button_*)]:text-error! data-invalid:[&_svg:not(button_*)]:text-error!",
        "[&_button[data-variant=ghost]:hover]:text-text [&_button[data-variant=ghost]:hover_svg]:text-text [&_button[data-variant=ghost]]:text-muted-foreground focus-within:[&_button[data-variant=ghost]]:text-primary",
        "[&:not(:has([data-align=block-start],[data-align=block-end]))_button]:h-[calc(100%-0.5rem)]",
        "[&:not(:has([data-align=block-start],[data-align=block-end]))_button[data-size^=icon]]:aspect-square [&:not(:has([data-align=block-start],[data-align=block-end]))_button[data-size^=icon]]:w-auto",
        "[&:not(:has([data-align=block-start],[data-align=block-end]))_[data-slot=badge]:not([data-size=dot])]:h-[calc(100%-0.5rem)] [&:not(:has([data-align=block-start],[data-align=block-end]))_[data-slot=badge]:not([data-size=dot])]:px-3",
        "data-[shape=rounded]:[&_button]:[--r-full:var(--radii-lg)] data-[shape=square]:[&_button]:[--r-full:var(--radii-md)]",
        "data-[shape=rounded]:[&_[data-slot=badge]]:rounded-lg data-[shape=square]:[&_[data-slot=badge]]:rounded-md",
    ],
    {
        defaultVariants: {
            shape: "pill",
            size: "default",
            variant: "filled",
        },
        variants: {
            shape: {
                pill: "rounded-full",
                round: "rounded-full",
                rounded: "rounded-lg",
                square: "rounded-md",
            },
            size: {
                default: `h-10 gap-2.5 px-4 text-base ${ADDON_INSET} [&_svg:not([class*='size-'])]:size-icon-sm`,
                lg: `h-12 gap-3 px-5 text-lg ${ADDON_INSET} [&_svg:not([class*='size-'])]:size-icon-md`,
                md: `h-10 gap-2.5 px-4 text-base ${ADDON_INSET} [&_svg:not([class*='size-'])]:size-icon-sm`,
                sm: `h-9 gap-2 px-3 text-sm ${ADDON_INSET} [&_svg:not([class*='size-'])]:size-icon-sm`,
                "dense-sm": `h-7 gap-1.5 px-2 text-caption pointer-coarse:h-touch-min ${ADDON_INSET} [&_svg:not([class*='size-'])]:size-icon-sm`,
                dense: `h-8 gap-2 px-2.5 text-lg md:text-sm pointer-coarse:h-touch-min ${ADDON_INSET} [&_svg:not([class*='size-'])]:size-icon-sm`,
                "dense-lg": `h-9 gap-2 px-3 text-lg md:text-sm pointer-coarse:h-touch-min ${ADDON_INSET} [&_svg:not([class*='size-'])]:size-icon-sm`,
            },
            variant: {
                filled: "bg-background-muted",
                outline: "bg-card",
                outlined: "bg-background",
            },
        },
    },
);

export const INPUT_TEXT = [
    "placeholder:text-muted-foreground/72 disabled:cursor-not-allowed",
    "[transition:background-color_5000000s_ease-in-out_0s] autofill:[-webkit-text-fill-color:var(--colors-text)]",
];

export const INPUT_FIELD = [
    "m-0 h-full w-full min-w-0 flex-1 border-0 bg-transparent p-0 text-text outline-none ring-0",
    ...INPUT_TEXT,
];

export const INPUT_SEARCH =
    "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none";

export const INPUT_FILE =
    "h-auto cursor-pointer text-muted-foreground file:me-3 file:cursor-pointer file:border-0 file:bg-transparent file:p-0 file:text-base file:font-medium file:text-text";
