import { cn } from "@/lib/utils/cn";

const tabBase =
    "text-muted-foreground hover:text-foreground data-active:text-foreground aria-expanded:text-foreground focus-visible:ring-ring/50 flex shrink-0 items-center gap-1.5 text-sm font-medium whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-inset [&_svg]:size-4 [&_svg]:shrink-0";

export const tabClasses = {
    line: cn(
        tabBase,
        "data-active:border-foreground rounded-t-md border-b-2 border-transparent px-3 py-2.5",
    ),
    pill: cn(
        tabBase,
        "hover:bg-sidebar-accent/40 aria-expanded:bg-sidebar-accent/40 data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground h-8 rounded-md px-3 transition-colors duration-(--durations-fast) ease-(--timing-functions-out)",
    ),
};
