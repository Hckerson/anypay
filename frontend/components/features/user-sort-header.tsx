"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import type { UserSort } from "@/lib/contract/schemas";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import type { UsersQuery } from "@/lib/types/users";
import { DEVL_RING } from "@/lib/ui/admin-users";
import { DEVL_ICONS, DEVL_ICON_STROKE } from "@/lib/ui/admin-users-icons";
import { filterHref } from "@/lib/users/query";
import { cn } from "@/lib/utils/cn";

type UserSortHeaderProps = { column: UserSort; label: string; query: UsersQuery; onNavigate: (href: string) => void; className?: string };

export function UserSortHeader({ column, label, query, onNavigate, className }: UserSortHeaderProps) {
    const active = query.sort === column;
    const order = active && query.order === "asc" ? "desc" : "asc";
    return (
        <button
            type="button"
            aria-label={USERS_COPY.table.sortBy(label)}
            className={cn("-mx-1 inline-flex cursor-pointer items-center gap-1 rounded px-1 hover:text-foreground pointer-coarse:min-h-11", DEVL_RING, className)}
            onClick={() => onNavigate(filterHref(query, { sort: column, order: active ? order : "asc" }))}
        >
            {label}
            <span className={cn("flex size-3.5 items-center justify-center transition-opacity duration-(--durations-fast)", active ? "opacity-100" : "opacity-0")}>
                <HugeiconsIcon
                    icon={active && query.order === "desc" ? DEVL_ICONS.sortDown : DEVL_ICONS.sortUp}
                    strokeWidth={DEVL_ICON_STROKE}
                    className="size-3"
                    aria-hidden="true"
                />
            </span>
        </button>
    );
}
