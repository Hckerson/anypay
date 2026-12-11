export const OVERLAY_BACKDROP = [
    "fixed inset-0 z-(--z-indices-modal-backdrop) bg-overlay backdrop-blur-sm supports-[-webkit-touch-callout:none]:absolute",
    "transition-opacity duration-(--durations-overlay-enter) ease-out data-starting-style:opacity-0",
    "data-ending-style:opacity-0 data-ending-style:duration-(--durations-overlay-exit) data-ending-style:ease-in-out",
];

export const OVERLAY_VIEWPORT =
    "fixed inset-0 z-(--z-indices-modal) grid grid-rows-[1fr_auto_3fr] justify-items-center p-md";

export const OVERLAY_VIEWPORT_SHEET =
    "max-sm:grid-rows-[1fr_auto] max-sm:p-0 max-sm:pt-12";

export const OVERLAY_POPUP = [
    "relative row-start-2 flex max-h-full min-h-0 w-full min-w-0 max-w-lg origin-center flex-col",
    "rounded-xl border bg-popover not-dark:bg-clip-padding text-popover-foreground shadow-xl outline-hidden will-change-transform",
    "opacity-[calc(1-var(--nested-dialogs))] sm:scale-[calc(1-0.1*var(--nested-dialogs))]",
    "transition-[scale,opacity,translate] duration-(--durations-overlay-enter) ease-out motion-reduce:transition-opacity",
    "data-ending-style:duration-(--durations-overlay-exit) data-ending-style:ease-in-out",
    "data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:sm:data-ending-style:scale-98 motion-safe:sm:data-starting-style:scale-98",
];

export const OVERLAY_POPUP_SHEET = [
    "max-sm:max-w-none max-sm:origin-bottom max-sm:rounded-none max-sm:border-x-0 max-sm:border-t max-sm:border-b-0",
    "motion-safe:max-sm:data-ending-style:translate-y-4 motion-safe:max-sm:data-starting-style:translate-y-4",
];

export const OVERLAY_FOOTER =
    "flex flex-col-reverse gap-sm px-lg sm:flex-row sm:justify-end sm:rounded-b-[calc(var(--radius-xl)-1px)]";

export const OVERLAY_FOOTER_FILLED = "border-t bg-background-muted py-md";

export const OVERLAY_TITLE = "cn-font-heading text-h3";

export const OVERLAY_DESCRIPTION = "text-sm text-muted-foreground";

export const OVERLAY_CLOSE =
    "absolute end-2 top-2 aspect-square px-0 pointer-coarse:min-h-touch-min pointer-coarse:min-w-touch-min";
