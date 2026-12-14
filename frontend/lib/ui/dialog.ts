export const DIALOG_BACKDROP =
    "fixed inset-0 z-(--z-indices-modal) bg-overlay transition-opacity duration-(--durations-overlay-enter) ease-(--timing-functions-out) data-ending-style:opacity-0 data-starting-style:opacity-0 data-ending-style:duration-(--durations-overlay-exit) motion-reduce:transition-none";

export const DIALOG_VIEWPORT =
    "fixed inset-0 z-(--z-indices-modal) grid grid-rows-[1fr_auto] justify-items-center overflow-hidden pt-12 sm:grid-rows-1 sm:place-items-center sm:p-12";

export const DIALOG_POPUP = [
    "relative row-start-2 flex max-h-full min-h-0 w-full min-w-0 flex-col overflow-hidden bg-background-alt text-text shadow-dialog outline-none will-change-transform sm:row-start-1 sm:min-w-70 sm:max-w-lg sm:origin-center sm:rounded-dialog",
    "max-sm:origin-bottom max-sm:rounded-t-dialog max-sm:rounded-b-none max-sm:pb-[env(safe-area-inset-bottom)]",
    "-translate-y-[calc(0.75rem*var(--nested-dialogs,0))] scale-[calc(1-0.05*var(--nested-dialogs,0))] opacity-[calc(1-0.15*var(--nested-dialogs,0))]",
    "transition-[scale,opacity,translate] duration-(--durations-overlay-enter) [transition-timing-function:var(--timing-functions-overshoot),var(--timing-functions-out),var(--timing-functions-overshoot)]",
    "data-ending-style:opacity-0 data-starting-style:opacity-0 data-ending-style:duration-(--durations-overlay-exit) data-ending-style:ease-(--timing-functions-out) motion-reduce:transition-none",
    "max-sm:data-ending-style:translate-y-6 max-sm:data-starting-style:translate-y-6 sm:data-ending-style:scale-85 sm:data-starting-style:scale-85",
].join(" ");

export const DIALOG_POPUP_FULLSCREEN =
    "max-sm:row-span-full max-sm:h-full max-sm:max-w-none max-sm:rounded-none max-sm:shadow-none max-sm:data-ending-style:translate-y-8 max-sm:data-starting-style:translate-y-8";

export const DIALOG_TITLE = "font-heading text-h3 text-text";

export const DIALOG_DESCRIPTION = "text-sm text-muted-foreground";

export const DIALOG_ICON =
    "mx-auto mb-1 flex size-12 shrink-0 items-center justify-center rounded-xl bg-dialog-icon text-primary [&_svg:not([class*='size-'])]:size-icon-md";

export const DIALOG_HEADER =
    "flex shrink-0 flex-col gap-2 px-6 not-has-[[data-slot=dialog-icon]]:in-data-closable:pe-14 pt-6 in-[[data-slot=dialog-popup]:not(:has([data-slot=dialog-panel],[data-slot=dialog-footer]))]:pb-6 has-[[data-slot=dialog-icon]]:text-center";

export const DIALOG_FOOTER =
    "mt-auto flex shrink-0 flex-wrap items-center justify-end gap-2 px-6 pt-4 pb-6";

export const DIALOG_PANEL =
    "min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-6 py-4 text-sm text-muted-foreground in-[[data-slot=dialog-popup]:not(:has([data-slot=dialog-header]))]:pt-6 in-[[data-slot=dialog-popup]:not(:has([data-slot=dialog-footer]))]:pb-6 [scrollbar-color:transparent_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin] focus-within:[scrollbar-color:var(--colors-scrollbar-thumb)_transparent] hover:[scrollbar-color:var(--colors-scrollbar-thumb)_transparent]";
