"use client";

import { AnimatePresence } from "motion/react";
import { UserListItem } from "@/components/features/user-list-item";
import { UserSortHeader } from "@/components/features/user-sort-header";
import { Checkbox } from "@/components/ui/checkbox";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import type { ConsoleUser, UserRowActions, UsersQuery } from "@/lib/types/users";
import { DEVL_HIT } from "@/lib/ui/admin-users";
import { cn } from "@/lib/utils/cn";

type UsersListProps = {
    rows: ConsoleUser[];
    total: number;
    query: UsersQuery;
    currentUserId: string;
    selected: string[];
    allChecked: boolean;
    someChecked: boolean;
    reduce: boolean;
    actions: UserRowActions;
    onSelectAll: (on: boolean) => void;
    onNavigate: (href: string) => void;
};

export function UsersList({ rows, total, query, currentUserId, selected, allChecked, someChecked, reduce, actions, onSelectAll, onNavigate }: UsersListProps) {
    return (
        <div className="@3xl:hidden">
            <div className={cn("flex items-center gap-3 border-b border-foreground/8 dark:border-foreground/6 px-4 py-2.5 text-caption text-muted-foreground", rows.length === 0 && "hidden")}>
                <Checkbox aria-label={USERS_COPY.table.selectAll} checked={allChecked} indeterminate={someChecked} className={DEVL_HIT} onCheckedChange={onSelectAll} />
                <span className="flex-1 font-medium tabular-nums">{USERS_COPY.table.count(total)}</span>
                <UserSortHeader column="lastActive" label={USERS_COPY.table.lastActive} query={query} onNavigate={onNavigate} />
            </div>
            <ul aria-label={USERS_COPY.title} className="divide-y divide-foreground/8 dark:divide-foreground/6">
                <AnimatePresence initial={false}>
                    {rows.map((user) => (
                        <UserListItem key={user.id} user={user} self={user.id === currentUserId} selected={selected.includes(user.id)} reduce={reduce} actions={actions} />
                    ))}
                </AnimatePresence>
            </ul>
        </div>
    );
}
