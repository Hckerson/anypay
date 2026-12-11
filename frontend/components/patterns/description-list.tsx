import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

type DescriptionListLayout = "inline" | "stacked";

type DescriptionListProps = ComponentProps<"dl"> & {
    layout?: DescriptionListLayout;
};

const LAYOUT_CLASSES = {
    inline: "flex flex-col",
    stacked: "flex flex-col gap-md",
} as const satisfies Record<DescriptionListLayout, string>;

export function DescriptionList({
    layout = "inline",
    className,
    ...props
}: DescriptionListProps) {
    return (
        <dl
            data-slot="description-list"
            data-layout={layout}
            className={cn(
                "group/description-list min-w-0",
                LAYOUT_CLASSES[layout],
                className,
            )}
            {...props}
        />
    );
}

export function DescriptionListItem({
    className,
    ...props
}: ComponentProps<"div">) {
    return (
        <div
            data-slot="description-list-item"
            className={cn(
                "flex min-w-0",
                "group-data-[layout=inline]/description-list:flex-row group-data-[layout=inline]/description-list:items-center group-data-[layout=inline]/description-list:justify-between group-data-[layout=inline]/description-list:gap-md",
                "group-data-[layout=inline]/description-list:border-b group-data-[layout=inline]/description-list:border-border-light group-data-[layout=inline]/description-list:py-sm group-data-[layout=inline]/description-list:last:border-b-0",
                "group-data-[layout=stacked]/description-list:flex-col group-data-[layout=stacked]/description-list:gap-xs",
                className,
            )}
            {...props}
        />
    );
}

export function DescriptionListTerm({
    className,
    ...props
}: ComponentProps<"dt">) {
    return (
        <dt
            data-slot="description-list-term"
            className={cn(
                "text-caption text-text-secondary flex items-center gap-xs",
                "group-data-[layout=inline]/description-list:shrink-0",
                className,
            )}
            {...props}
        />
    );
}

export function DescriptionListDetail({
    className,
    ...props
}: ComponentProps<"dd">) {
    return (
        <dd
            data-slot="description-list-detail"
            className={cn(
                "text-sm text-text flex min-w-0 items-center gap-xs",
                "group-data-[layout=inline]/description-list:flex-1 group-data-[layout=inline]/description-list:justify-end group-data-[layout=inline]/description-list:text-end",
                "group-data-[layout=stacked]/description-list:justify-start group-data-[layout=stacked]/description-list:text-start",
                className,
            )}
            {...props}
        />
    );
}
