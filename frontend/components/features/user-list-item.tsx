"use client";

import { motion } from "motion/react";
import { UserAvatar } from "@/components/features/user-avatar";
import { UserRolePill } from "@/components/features/user-role-pill";
import { UserStatusTag } from "@/components/features/user-status-tag";
import { Checkbox } from "@/components/ui/checkbox";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import type { ConsoleUser, UserRowActions } from "@/lib/types/users";
import { DEVL_HIT, DEVL_RING, devlRowMotion } from "@/lib/ui/admin-users";
import { ago, userLabel } from "@/lib/users/format";
import { cn } from "@/lib/utils/cn";

type UserListItemProps = { user: ConsoleUser; self: boolean; selected: boolean; reduce: boolean; actions: UserRowActions };

export function UserListItem({ user, self, selected, reduce, actions }: UserListItemProps) {
    const label = userLabel(user);
    return (
        <motion.li {...devlRowMotion(reduce)} className={cn("flex items-center gap-3 px-4 py-3 transition-colors duration-(--durations-fast)", selected && "bg-wash-active")}>
            {self ? (
                <span className="size-4 shrink-0" />
            ) : (
                <Checkbox aria-label={USERS_COPY.table.select(label)} checked={selected} className={DEVL_HIT} onCheckedChange={(on) => actions.select(user.id, on)} />
            )}
            <button type="button" className={cn("flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg text-left", DEVL_RING)} onClick={() => actions.view(user.id)}>
                <UserAvatar user={user} />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex items-center gap-1.5 truncate font-medium">
                        <span className="truncate">{label}</span>
                        {self ? <span className="text-caption font-normal text-muted-foreground">{USERS_COPY.table.you}</span> : null}
                    </span>
                    <span className="flex items-center gap-2 text-caption text-muted-foreground">
                        <UserStatusTag status={user.status} />
                        <span aria-hidden="true">·</span>
                        <span className="truncate tabular-nums">{user.status === "PENDING" ? USERS_COPY.table.sent(user.joined) : ago(user.minutesSinceActive)}</span>
                    </span>
                </span>
            </button>
            <UserRolePill role={user.role} />
        </motion.li>
    );
}
