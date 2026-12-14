import type { AccentRole } from "@/lib/types";

export const HANDOFF_ROOT = "@container relative w-full overflow-hidden bg-background px-5 py-[clamp(--spacing(16),8cqi,--spacing(26))] text-text antialiased";

export const HANDOFF_PANEL = [
    "relative mx-auto grid max-w-280 grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-10 overflow-hidden p-[clamp(--spacing(7),4.5cqi,--spacing(14))]",
    "rounded-card border border-text/8 bg-(image:--gradients-handoff-panel) shadow-handoff-panel @max-[860px]:grid-cols-[minmax(0,1fr)]",
    "before:pointer-events-none before:absolute before:inset-0 before:bg-(image:--gradients-handoff-grid) before:[background-size:2rem_2rem] before:[mask-image:var(--gradients-handoff-grid-mask)] before:content-['']",
].join(" ");

export const HANDOFF_EYEBROW = "inline-flex items-center gap-2 text-label text-text-secondary";

export const HANDOFF_TITLE = "mt-3.5 mb-0 text-h1";

export const HANDOFF_SUB = "mt-3 mb-0 max-w-110 text-lg text-text-secondary";

export const HANDOFF_STEPS = "mt-6.5 mb-0 grid list-none gap-3 p-0 [counter-reset:handoff]";

export const HANDOFF_STEP = [
    "flex items-center gap-3 text-base text-text [counter-increment:handoff]",
    "before:grid before:size-6.5 before:flex-none before:place-items-center before:rounded-full before:border before:border-text/12 before:bg-text/4 before:text-caption before:font-semibold before:text-text before:content-[counter(handoff)]",
].join(" ");

export const HANDOFF_FORM = [
    "mt-7 flex max-w-105 gap-2 rounded-full border border-text/10 bg-background-muted p-1.25",
    "transition-[border-color,box-shadow] duration-(--durations-normal) ease-(--timing-functions-out) motion-reduce:transition-none",
    "focus-within:border-(--handoff-accent)/60 focus-within:shadow-handoff-focus @max-[480px]:flex-col @max-[480px]:rounded-2xl",
].join(" ");

export const HANDOFF_INPUT = "h-10 min-w-0 flex-1 border-0 bg-transparent px-3.5 text-base text-text outline-none placeholder:text-text-muted";

export const HANDOFF_MSG = "ms-1.5 mt-2.5 mb-0 min-h-5 text-caption text-text-secondary data-[ok=true]:text-(--handoff-accent-ink)";

export const HANDOFF_STORE = [
    "inline-flex h-8.5 items-center gap-1.75 rounded-lg border border-text/10 px-3.5 text-label font-semibold text-text-secondary no-underline pointer-coarse:min-h-touch-min",
    "transition-colors duration-(--durations-normal) ease-(--timing-functions-out) hover:border-text/22 hover:text-text motion-reduce:transition-none",
].join(" ");

export const HANDOFF_VISUAL = "relative flex min-h-100 items-center justify-center @max-[860px]:min-h-95";

export const HANDOFF_CARD =
    "relative z-2 w-67.5 rounded-card border border-text/12 bg-(image:--gradients-handoff-card) p-5 shadow-handoff-card backdrop-blur-md motion-safe:animate-handoff-float";

export const HANDOFF_QR = "relative overflow-hidden rounded-2xl bg-qr-paper p-3.5 text-qr-ink";

export const HANDOFF_LOGO =
    "absolute inset-0 m-auto grid size-11.5 place-items-center rounded-xl border-4 border-qr-paper bg-(image:--gradients-handoff-logo) text-qr-paper";

export const HANDOFF_SCAN = [
    "pointer-events-none absolute inset-x-1.5 top-0 h-0.5 rounded-xs bg-(--handoff-accent) shadow-handoff-scan motion-safe:animate-handoff-scan motion-reduce:top-1/2",
    "after:absolute after:inset-x-0 after:bottom-0.5 after:h-11.5 after:bg-(image:--gradients-handoff-scan) after:content-['']",
].join(" ");

export const HANDOFF_BRACKET = "pointer-events-none absolute size-5.5 border-3 border-(--handoff-accent)";

export const HANDOFF_BRACKETS = [
    "top-1.5 start-1.5 border-e-0 border-b-0 rounded-ss-ndeko-md",
    "top-1.5 end-1.5 border-s-0 border-b-0 rounded-se-ndeko-md",
    "bottom-1.5 start-1.5 border-e-0 border-t-0 rounded-es-ndeko-md",
    "bottom-1.5 end-1.5 border-s-0 border-t-0 rounded-ee-ndeko-md",
] as const;

export const HANDOFF_META = "mt-3.5 flex items-center justify-between gap-2.5 text-caption text-text-secondary";

export const HANDOFF_BAR = "mt-2 h-0.75 overflow-hidden rounded-full bg-text/7";

export const HANDOFF_BAR_FILL =
    "block h-full w-[calc(var(--handoff-t)*100%)] rounded-[inherit] bg-(--handoff-accent) motion-safe:transition-[width] motion-safe:duration-(--durations-tick) motion-safe:ease-(--timing-functions-linear)";

export const HANDOFF_PHONE =
    "absolute end-[2%] bottom-0 z-1 h-75 w-37.5 rotate-8 rounded-[1.875rem] bg-(image:--gradients-handoff-phone) p-1.75 opacity-90 shadow-handoff-phone @max-[480px]:hidden";

export const HANDOFF_SCREEN = "h-full overflow-hidden rounded-card bg-(image:--gradients-handoff-screen) px-3 pt-7.5 pb-3";

export const HANDOFF_PHONE_LINE = "mt-2 h-1.5 rounded-sm bg-text/8";

export const HANDOFF_PHONE_BUTTON = "mt-3.5 block h-6.5 rounded-full bg-(--handoff-accent) text-center text-micro leading-6.5 text-text-inverse";

export const HANDOFF_SEND = [
    "h-10 flex-none cursor-pointer rounded-full border-0 bg-primary px-4.5 text-label font-semibold text-text-inverse @max-[480px]:w-full",
    "transition-[background-color,transform] duration-(--durations-normal) ease-(--timing-functions-out) motion-reduce:transition-none",
    "hover:bg-primary-dark active:scale-97 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--handoff-accent)",
].join(" ");

const ACCENT_INK: Record<AccentRole, string> = {
    primary: "primary-dark",
    accent: "accent-dark",
    highlight: "highlight-dark",
    success: "success",
    warning: "warning",
    error: "error",
    info: "info",
};

export const handoffVars = (accent: AccentRole) => ({
    "--handoff-accent": `var(--colors-${accent})`,
    "--handoff-accent-ink": `var(--colors-${ACCENT_INK[accent]})`,
    "--handoff-accent-light": `var(--colors-${accent}-light)`,
});
