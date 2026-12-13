import { cva, type VariantProps } from "class-variance-authority";

export const switchVariants = cva(
    [
        "peer relative inline-block shrink-0 cursor-pointer",
        "[contain:layout]",
        "touch-manipulation [-webkit-tap-highlight-color:transparent]",
        "rounded-(--switch-track-radius) [corner-shape:var(--switch-corner-shape,round)]",
        "[--thumb-h:var(--thumb-size)]",
        "[--thumb-w:calc(var(--thumb-size)*var(--thumb-aspect))]",
        "[--travel:calc(var(--thumb-w)*var(--travel-ratio))]",
        "supports-[width:round(1px,1px)]:[--thumb-h:round(var(--thumb-size),1px)]",
        "supports-[width:round(1px,1px)]:[--thumb-w:round(calc(var(--thumb-size)*var(--thumb-aspect)),1px)]",
        "supports-[width:round(1px,1px)]:[--travel:round(calc(var(--thumb-w)*var(--travel-ratio)),1px)]",
        "h-[calc(var(--thumb-h)+4px)]",
        "w-[calc(var(--thumb-w)+var(--travel)+4px)]",
        "[--switch-hover-ext:round(calc(var(--thumb-h)*0.125),1px)]",
        "[--switch-press-ext:round(calc(var(--thumb-h)*0.25),1px)]",
        "[--switch-p:0] data-checked:[--switch-p:1]",
        "[--switch-hover-part:0px] [--switch-press-part:0px] [--switch-press:0px]",
        "[--switch-ext:max(var(--switch-hover-part),var(--switch-press-part))]",
        "motion-safe:not-data-disabled:hover:[--switch-hover-part:var(--switch-hover-ext)]",
        "motion-safe:not-data-disabled:group-hover/switch:[--switch-hover-part:var(--switch-hover-ext)]",
        "motion-safe:pointer-fine:not-data-disabled:data-highlighted:[--switch-hover-part:var(--switch-hover-ext)]",
        "motion-safe:pointer-fine:not-data-disabled:active:[--switch-press-part:var(--switch-press-ext)]",
        "motion-safe:pointer-fine:not-data-disabled:group-active/switch:[--switch-press-part:var(--switch-press-ext)]",
        "[--switch-track-bg:var(--switch-track,var(--colors-border-dark))]",
        "[--switch-track-bg-hover:var(--switch-track-hover,var(--colors-text-muted))]",
        "[--switch-fill-bg:var(--switch-fill,var(--switch-fill-preset))]",
        "[--switch-thumb-bg:var(--switch-thumb,var(--colors-emphasis-foreground))]",
        "data-checked:[--switch-thumb-bg:var(--switch-thumb,var(--switch-thumb-preset))]",
        "switch-fill-hover",
        "data-unchecked:bg-(--switch-track-bg) data-checked:bg-(--switch-fill-bg)",
        "not-data-disabled:hover:data-unchecked:bg-(--switch-track-bg-hover)",
        "not-data-disabled:group-hover/switch:data-unchecked:bg-(--switch-track-bg-hover)",
        "not-data-disabled:data-highlighted:data-unchecked:bg-(--switch-track-bg-hover)",
        "not-data-disabled:hover:data-checked:bg-(--switch-fill-hover)",
        "not-data-disabled:group-hover/switch:data-checked:bg-(--switch-fill-hover)",
        "not-data-disabled:data-highlighted:data-checked:bg-(--switch-fill-hover)",
        "ease-(--timing-functions-out)",
        "motion-reduce:transition-none",
        "focus-visible:outline-focus outline-0 -outline-offset-1 outline-transparent outline-solid focus-visible:outline-2 focus-visible:-outline-offset-1",
        "pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:content-['']",
        "pointer-coarse:before:inset-y-[calc((100%-var(--sizes-target-min))/2)]",
        "data-disabled:cursor-not-allowed data-disabled:opacity-disabled",
    ],
    {
        variants: {
            color: {
                primary:
                    "[--switch-fill-preset:var(--colors-primary)] [--switch-thumb-preset:var(--colors-text-inverse)]",
                neutral:
                    "[--switch-fill-preset:var(--colors-emphasis)] [--switch-thumb-preset:var(--colors-emphasis-foreground)]",
            },
            shape: {
                circle: [
                    "[--switch-radius:var(--radii-full)] [--switch-track-radius:var(--radii-full)]",
                    "[--thumb-aspect:1] [--travel-ratio:0.8]",
                ].join(" "),
                pill: [
                    "[--switch-radius:var(--radii-full)] [--switch-track-radius:var(--radii-full)]",
                    "[--thumb-aspect:1.8] [--travel-ratio:0.45]",
                ].join(" "),
                squircle: [
                    "[--switch-radius:calc(var(--thumb-h)*0.3)]",
                    "[--switch-track-radius:calc((var(--thumb-h)+4px)*0.3)]",
                    "supports-[corner-shape:squircle]:[--switch-radius:calc(var(--thumb-h)*0.5)]",
                    "supports-[corner-shape:squircle]:[--switch-track-radius:calc((var(--thumb-h)+4px)*0.5)]",
                    "[--switch-corner-shape:squircle]",
                    "[--thumb-aspect:1] [--travel-ratio:0.8]",
                ].join(" "),
            },
            size: {
                xs: "[--thumb-size:--spacing(3.5)]",
                sm: "[--thumb-size:--spacing(4)]",
                default: "[--thumb-size:--spacing(5)]",
            },
            motion: {
                default: [
                    "[--switch-split:1] [--switch-duration:var(--durations-normal)]",
                    "transition-[background-color,--switch-ext,--switch-press]",
                    "duration-[var(--durations-fast),var(--durations-normal),var(--durations-normal)]",
                    "motion-safe:pointer-fine:transition-[background-color,--switch-p,--switch-ext,--switch-press]",
                    "motion-safe:pointer-fine:duration-[var(--durations-fast),var(--switch-duration),var(--durations-normal),var(--durations-normal)]",
                    "motion-safe:pointer-fine:not-data-disabled:active:[--switch-press:var(--switch-press-squash)]",
                    "motion-safe:pointer-fine:not-data-disabled:group-active/switch:[--switch-press:var(--switch-press-squash)]",
                ].join(" "),
                stretch: [
                    "[--switch-split:0.5] [--switch-duration:var(--durations-normal)]",
                    "transition-[background-color,--switch-p,--switch-ext]",
                    "duration-[var(--durations-fast),var(--switch-duration),var(--durations-normal)]",
                ].join(" "),
            },
            squash: {
                true: "[--switch-press-squash:round(calc(var(--thumb-h)*0.25),1px)]",
                false: "[--switch-press-squash:0px]",
            },
        },
        defaultVariants: {
            color: "neutral",
            shape: "circle",
            size: "default",
            motion: "default",
            squash: true,
        },
    },
);

export const switchThumbVariants = cva(
    [
        "pointer-events-none absolute top-0 block bg-(--switch-thumb-bg)",
        "rounded-(--switch-radius) [corner-shape:var(--switch-corner-shape,round)]",
        "[--lead:min(1,var(--switch-p)/var(--switch-split))]",
        "[--trail:max(0,(var(--switch-p)-(1-var(--switch-split)))/var(--switch-split))]",
        "ms-[calc(-1*var(--switch-ext)*var(--trail))]",
        "me-[calc(-1*var(--switch-ext)*(1-var(--lead)))]",
        "w-auto h-[calc(var(--thumb-h)-var(--switch-press-total))]",
        "[--switch-press-total:max(var(--switch-press),calc(var(--switch-press-squash)*(var(--lead)-var(--trail))))]",
        "[transform:translateY(calc(2px+var(--switch-press-total)/2))]",
        "shadow-thumb",
        "motion-reduce:transition-none",
    ],
    {
        variants: {
            motion: {
                default: [
                    "start-[2px] end-[calc(2px+var(--travel))]",
                    "[translate:0_0] [[data-checked]>&]:[translate:var(--travel)_0] rtl:[[data-checked]>&]:[translate:calc(var(--travel)*-1)_0]",
                    "transition-[background-color,translate] duration-[var(--durations-fast),var(--switch-duration)] ease-(--timing-functions-out)",
                ].join(" "),
                stretch: [
                    "start-[calc(2px+var(--travel)*var(--trail))]",
                    "end-[calc(2px+var(--travel)*(1-var(--lead)))]",
                    "transition-[background-color] duration-(--durations-fast) ease-(--timing-functions-out)",
                ].join(" "),
            },
        },
        defaultVariants: {
            motion: "default",
        },
    },
);

export type SwitchVariants = {
    [K in keyof VariantProps<typeof switchVariants>]?: NonNullable<VariantProps<typeof switchVariants>[K]>;
};
