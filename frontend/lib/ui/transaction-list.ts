export const TRX_ROOT =
    "@container w-full min-w-0 overflow-y-auto overscroll-contain text-sm text-text [scrollbar-width:thin] [scrollbar-color:var(--colors-border)_transparent]";

export const TRX_DAY =
    "sticky top-0 z-2 m-0 flex items-center justify-between border-b border-border-light bg-(--trx-bg) px-2.5 pt-1.75 pb-1.5 text-micro text-text-secondary uppercase";

export const TRX_NET = "font-normal tracking-normal normal-case figure text-text-muted";

export const TRX_ITEM =
    "group relative rounded-lg motion-safe:animate-trx-in motion-safe:[animation-delay:calc(var(--trx-i,0)*var(--durations-stagger))]";

export const TRX_ROW = [
    "flex w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.75 text-start",
    "transition-colors duration-(--durations-fast) ease-(--timing-functions-out) motion-reduce:transition-none",
    "hover:bg-wash-hover group-data-[open=true]:bg-(--trx-accent)/11",
    "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
].join(" ");

export const TRX_TILE = "grid size-8 flex-none place-items-center rounded-lg border text-label font-semibold @max-[300px]:hidden";

export const TRX_SUB = "truncate text-caption text-text-secondary";

export const TRX_CHIP = "flex-none rounded-full border border-warning-fill/30 bg-warning-fill/14 px-1.5 text-micro leading-4 font-medium text-warning";

export const TRX_AMOUNT = "flex-none font-semibold whitespace-nowrap figure data-[income=true]:text-success";

export const TRX_DRAWER =
    "grid grid-rows-[0fr] transition-[grid-template-rows] duration-(--durations-slow) ease-(--timing-functions-out) group-data-[open=true]:grid-rows-[1fr] motion-reduce:transition-none";

export const TRX_DETAIL = [
    "ms-13 me-2.5 mt-0.5 mb-1.5 flex items-center justify-between gap-2.5 rounded-lg border border-border-light bg-background px-2.5 py-2 @max-[300px]:ms-2.5",
    "-translate-y-1 opacity-0 transition-[opacity,transform] duration-(--durations-normal) ease-(--timing-functions-out) delay-(--durations-stagger)",
    "group-data-[open=true]:translate-y-0 group-data-[open=true]:opacity-100 motion-reduce:transition-none",
].join(" ");

export const TRX_LABEL = "text-micro text-text-muted uppercase";

export const TRX_REF = "truncate font-mono text-caption text-text";

export const TRX_COPY = [
    "inline-flex h-control-sm flex-none cursor-pointer items-center gap-1.25 rounded-md border border-border bg-background-muted px-2.25 text-caption text-text [&_svg]:size-3",
    "transition-colors duration-(--durations-fast) ease-(--timing-functions-smooth) motion-reduce:transition-none",
    "hover:border-border-dark hover:bg-trx-copy-hover",
    "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
    "data-[copied=true]:border-success-fill/40 data-[copied=true]:text-success",
].join(" ");

export const trxVars = (surface: string, accent: string) => ({
    "--trx-bg": `var(--colors-${surface})`,
    "--trx-accent": `var(--colors-${accent})`,
});
