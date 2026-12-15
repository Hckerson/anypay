"use client";

import { motion } from "motion/react";
import type { MouseEvent } from "react";
import { UserAvatar } from "@/components/features/user-avatar";
import { UserRoleMenu } from "@/components/features/user-role-menu";
import { UserRowMenu } from "@/components/features/user-row-menu";
import { UserStatusTag } from "@/components/features/user-status-tag";
import { UserTeams } from "@/components/features/user-teams";
import { UserTwoFactor } from "@/components/features/user-two-factor";
import { Checkbox } from "@/components/ui/checkbox";
import { TableCell, TableRow } from "@/components/ui/table";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import type { ConsoleUser, UserRowActions } from "@/lib/types/users";
import { DEVL_HIT, DEVL_RING, devlRowMotion } from "@/lib/ui/admin-users";
import { ago, userContact, userLabel } from "@/lib/users/format";
import { cn } from "@/lib/utils/cn";

const MotionTableRow = motion.create(TableRow);

const INTERACTIVE = "button, a, [role=checkbox], [role=menuitem], [role=menuitemradio]";

type UserTableRowProps = { user: ConsoleUser; self: boolean; selected: boolean; reduce: boolean; actions: UserRowActions };

export function UserTableRow({ user, self, selected, reduce, actions }: UserTableRowProps) {
    const label = userLabel(user);
    const openFromRow = (event: MouseEvent) => {
        if (event.target instanceof Element && event.target.closest(INTERACTIVE)) return;
        actions.view(user.id);
    };
    return (
        <MotionTableRow {...devlRowMotion(reduce)} className="group/row cursor-pointer" data-state={selected ? "selected" : undefined} onClick={openFromRow}>
            <TableCell className="py-2.5 ps-4 has-[[role=checkbox]]:w-auto first:has-[[role=checkbox]]:pe-4">
                <div className="flex min-w-0 items-center gap-3">
                    {self ? (
                        <span className="size-4 shrink-0" />
                    ) : (
                        <Checkbox aria-label={USERS_COPY.table.select(label)} checked={selected} className={DEVL_HIT} onCheckedChange={(on) => actions.select(user.id, on)} />
                    )}
                    <UserAvatar user={user} />
                    <div className="flex min-w-0 flex-1 flex-col">
                        <button
                            type="button"
                            title={label}
                            className={cn("flex w-fit max-w-full cursor-pointer items-center gap-1.5 truncate rounded text-left font-medium hover:underline", DEVL_RING)}
                            onClick={() => actions.view(user.id)}
                        >
                            <span className="truncate">{label}</span>
                            {self ? <span className="text-caption font-normal text-muted-foreground">{USERS_COPY.table.you}</span> : null}
                        </button>
                        <span title={user.email ?? user.walletAddress ?? undefined} className="truncate text-caption text-muted-foreground">
                            {user.fullName ? userContact(user) : USERS_COPY.table.notJoined}
                        </span>
                    </div>
                </div>
            </TableCell>
            <TableCell>
                <UserRoleMenu user={user} self={self} onChange={(role) => actions.role(user, role)} />
            </TableCell>
            <TableCell>
                <div className="flex flex-col">
                    <UserStatusTag status={user.status} />
                    {user.status === "PENDING" ? <span className="text-caption text-muted-foreground">{USERS_COPY.table.sent(user.joined)}</span> : null}
                </div>
            </TableCell>
            <TableCell>
                <UserTwoFactor user={user} />
            </TableCell>
            <TableCell>
                <UserTeams teams={user.teams} />
            </TableCell>
            <TableCell className="text-caption text-muted-foreground tabular-nums">{ago(user.minutesSinceActive)}</TableCell>
            <TableCell className="pe-3 text-right">
                <UserRowMenu
                    user={user}
                    self={self}
                    onView={() => actions.view(user.id)}
                    onResend={actions.resend}
                    onStatus={(status) => actions.status(user, status)}
                    onRemove={() => actions.remove([user.id])}
                />
            </TableCell>
        </MotionTableRow>
    );
}
