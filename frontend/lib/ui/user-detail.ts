import { cn } from "@/lib/utils/cn";
import { DEVL_RING } from "@/lib/ui/admin-users";

export const USER_DETAIL_GRID = "grid items-start gap-5 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] @4xl:gap-6";

export const USER_DETAIL_COLUMN = "flex min-w-0 flex-col gap-6";

export const USER_DETAIL_RAIL = "flex min-w-0 flex-col gap-6";

export const USER_DETAIL_HEAD = "flex flex-col gap-4 @3xl:flex-row @3xl:items-center @3xl:justify-between";

export const USER_DETAIL_ACTIONS = "border-t-0 p-0 @3xl:w-80";

export const USER_DETAIL_BACK = cn(
    "-ms-2 inline-flex h-8 w-fit items-center gap-1.5 rounded-md px-2 text-caption font-medium text-muted-foreground transition-colors duration-(--durations-fast) hover:bg-wash-hover hover:text-foreground pointer-coarse:h-11 [&_svg]:size-4",
    DEVL_RING,
);

export const USER_DETAIL_TOAST_DOCK = "pointer-events-none fixed inset-x-0 bottom-4 z-(--z-indices-popover) flex justify-center px-3";
