export const STEPPER_LINE =
    "absolute start-[calc(100%/(2*var(--stp-n)))] end-[calc(100%/(2*var(--stp-n)))] top-3.25 h-0.5 overflow-hidden rounded-xs bg-text/15";

export const STEPPER_FILL =
    "block size-full origin-left scale-x-(--stp-fill) bg-primary rtl:origin-right motion-safe:transition-transform motion-safe:duration-(--durations-slower) motion-safe:ease-(--timing-functions-out)";

export const STEPPER_ITEM = "group flex min-w-0 flex-1 basis-0 flex-col items-center gap-1.5";

export const STEPPER_DOT = [
    "grid size-7 place-items-center rounded-full border-2 border-text/22 bg-background-alt p-0 text-caption leading-none font-semibold text-text-muted",
    "motion-safe:transition-[background-color,border-color,color,box-shadow] motion-safe:duration-(--durations-slow) motion-safe:ease-(--timing-functions-out)",
    "[button&]:cursor-pointer [button&]:hover:border-primary focus-visible:outline-offset-3",
    "group-data-[state=done]:border-primary group-data-[state=done]:bg-primary group-data-[state=done]:text-text-inverse",
    "group-data-[state=current]:border-primary group-data-[state=current]:text-text group-data-[state=current]:shadow-stepper-current",
].join(" ");

export const STEPPER_TITLE = [
    "max-w-full truncate text-center text-micro leading-tight font-normal tracking-normal text-text-muted",
    "motion-safe:transition-colors motion-safe:duration-(--durations-slow) group-data-[state=current]:text-text group-data-[state=done]:text-text",
].join(" ");

export const STEPPER_PANEL = "data-[dir='1']:motion-safe:animate-stepper-forward data-[dir='-1']:motion-safe:animate-stepper-back";

export const STEPPER_ACTIONS = "flex items-center justify-between gap-2";

export const STEPPER_BUTTON = [
    "cursor-pointer rounded-md border border-text/25 bg-transparent px-3.5 py-1.5 text-sm leading-tight text-text",
    "motion-safe:transition-[background-color,border-color,opacity] motion-safe:duration-(--durations-normal) motion-safe:ease-(--timing-functions-smooth)",
    "hover:not-disabled:bg-text/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
    "disabled:cursor-default disabled:opacity-35",
    "data-[primary=true]:border-primary data-[primary=true]:bg-primary data-[primary=true]:text-text-inverse data-[primary=true]:hover:not-disabled:bg-primary-dark",
].join(" ");
