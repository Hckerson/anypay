import { COMMAND_LAYOUTS } from "@/lib/ui/command-layouts";
import { COSS_ALPHA_EDGE } from "@/lib/ui/edges";
import { cn } from "@/lib/utils/cn";

export type CommandVariant = "spotlight" | "compact" | "grid" | "split" | "inline";

const PRESSABLE =
    "cursor-pointer outline-none duration-(--durations-fast) ease-(--timing-functions-out) hover:bg-wash-hover focus-visible:ring-[3px] focus-visible:ring-ring/30";

export const COMMAND_GLYPH_STROKE = 2;

const OVERLAY_FADE =
    "duration-(--durations-overlay-enter) ease-(--timing-functions-out) data-ending-style:duration-(--durations-overlay-exit) in-data-instant:transition-none data-instant:transition-none motion-reduce:transition-none";

export const COMMAND_SLOTS = {
    root: "group/command @container relative flex min-h-0 w-full flex-col overflow-hidden text-text",
    inputRow: `flex shrink-0 items-center gap-3 border-b ${COSS_ALPHA_EDGE.border}`,
    inputIcon: "flex shrink-0 items-center justify-center text-text-muted [&_svg]:size-full",
    input: "h-full min-w-0 flex-1 bg-transparent text-text outline-none placeholder:text-text-muted/75",
    prefix: "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-lg bg-background-muted px-2 text-label text-text [&_svg]:size-3.5",
    inputAction: `inline-flex h-8 shrink-0 items-center gap-2 rounded-lg ps-2.5 pe-1 text-base text-text-muted transition-[background-color,color,scale] hover:text-text active:scale-[0.97] ${PRESSABLE}`,
    body: "flex min-h-0 flex-1",
    list: "min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-color:var(--colors-border)_transparent] [scrollbar-width:thin]",
    group: "[&:not(:has([data-slot=command-item]))]:hidden",
    groupLabel: "select-none text-caption font-medium text-text-muted",
    item: "group/item relative flex cursor-default select-none items-center outline-none data-highlighted:bg-wash-hover data-disabled:opacity-disabled",
    itemIcon: "flex shrink-0 items-center justify-center [&>svg]:size-full",
    itemTitle: "truncate text-text",
    itemSubtitle: "hidden truncate text-text-muted @[30rem]:block",
    itemEnd: "ms-auto flex shrink-0 items-center gap-2 ps-3 text-text-muted [&>span>svg]:size-4",
    badge: "inline-flex h-5 items-center rounded-md bg-info/12 px-1.5 text-micro font-medium tracking-normal text-info",
    keys: "flex items-center gap-1",
    key: `inline-flex h-5 min-w-5 items-center justify-center rounded-md border ${COSS_ALPHA_EDGE.border} bg-background-muted/50 px-1 font-body text-micro font-medium leading-none tracking-normal text-text-muted`,
    empty: "flex flex-col items-center justify-center gap-1 px-4 py-10 text-center text-base text-text-muted",
    loading: "flex items-center justify-center gap-2 px-4 py-8 text-base text-text-muted",
    separator: `mx-3 my-1.5 h-px shrink-0 ${COSS_ALPHA_EDGE.bg}`,
    footer: `flex shrink-0 items-center gap-1 border-t ${COSS_ALPHA_EDGE.border}`,
    footerLead: "me-auto flex min-w-0 items-center gap-2 text-sm text-text-muted [&_svg]:size-4",
    footerBar: "flex items-center gap-1",
    footerButton: `inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-text-muted transition-[background-color,color,scale] hover:text-text active:scale-[0.96] data-popup-open:bg-wash-hover [&_svg]:size-4 ${PRESSABLE}`,
    footerAction: `inline-flex h-7 shrink-0 items-center gap-2 rounded-lg ps-2.5 pe-1 text-label text-text transition-[background-color,scale] active:scale-[0.97] data-popup-open:bg-wash-hover ${PRESSABLE}`,
    footerDivider: `mx-1 h-4 w-px ${COSS_ALPHA_EDGE.bg}`,
    pane: `hidden w-[45%] shrink-0 flex-col overflow-y-auto border-s ${COSS_ALPHA_EDGE.border} bg-background-muted/30 @[36rem]:flex`,
    gridRow: "grid gap-1",
    backdrop: `fixed inset-0 z-(--z-indices-modal) bg-overlay backdrop-blur-[2px] transition-opacity data-starting-style:opacity-0 data-ending-style:opacity-0 ${OVERLAY_FADE}`,
    viewport: "fixed inset-0 z-(--z-indices-modal) flex items-start justify-center px-3 pt-command-offset",
    popup: `@container flex max-h-[min(34rem,78vh)] w-full flex-col overflow-hidden rounded-2xl border ${COSS_ALPHA_EDGE.border} bg-background-alt shadow-command-dialog outline-none data-[variant=spotlight]:rounded-spotlight transition-[opacity,scale] data-starting-style:scale-[0.98] data-starting-style:opacity-0 data-ending-style:scale-[0.98] data-ending-style:opacity-0 ${OVERLAY_FADE}`,
} as const;

export type CommandSlot = keyof typeof COMMAND_SLOTS;

export const commandSlot = (variant: CommandVariant, slot: CommandSlot, className?: string) =>
    cn(COMMAND_SLOTS[slot], COMMAND_LAYOUTS[variant][slot], className);

export const COMMAND_DIALOG_WIDTH: Record<CommandVariant, string> = {
    spotlight: "max-w-[47rem]",
    compact: "max-w-[34rem]",
    grid: "max-w-[40rem]",
    split: "max-w-[50rem]",
    inline: "max-w-[40rem]",
};

export const COMMAND_PANEL = `border ${COSS_ALPHA_EDGE.border} bg-background-alt shadow-command-panel`;
