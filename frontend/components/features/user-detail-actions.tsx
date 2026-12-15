"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import type { ConsoleUser, UserRowActions } from "@/lib/types/users";
import { DEVL_PRESS } from "@/lib/ui/admin-users";
import { DEVL_ICONS, DEVL_ICON_STROKE } from "@/lib/ui/admin-users-icons";
import { cn } from "@/lib/utils/cn";

const icon = (name: keyof typeof DEVL_ICONS) => <HugeiconsIcon icon={DEVL_ICONS[name]} strokeWidth={DEVL_ICON_STROKE} aria-hidden="true" />;

type UserDetailActionsProps = { user: ConsoleUser; actions: UserRowActions; canRemove?: boolean; className?: string };

export function UserDetailActions({ user, actions, canRemove = true, className }: UserDetailActionsProps) {
    const suspended = user.status === "SUSPENDED";
    return (
        <div className={cn("flex shrink-0 gap-2 border-t border-border p-4", className)}>
            {user.status === "PENDING" ? (
                <Button className={cn("flex-1", DEVL_PRESS)} size="sm" variant="outline" onClick={actions.resend}>
                    {icon("send")} {USERS_COPY.rowMenu.resend}
                </Button>
            ) : (
                <Button className={cn("flex-1", DEVL_PRESS)} size="sm" variant="outline" onClick={() => actions.status(user, suspended ? "ACTIVE" : "SUSPENDED")}>
                    {icon(suspended ? "userCheck" : "userBlock")}
                    {suspended ? USERS_COPY.rowMenu.reactivate : USERS_COPY.rowMenu.suspend}
                </Button>
            )}
            {canRemove ? (
                <Button className={cn("flex-1", DEVL_PRESS)} size="sm" variant="destructive-outline" onClick={() => actions.remove([user.id])}>
                    {icon("userRemove")} {user.status === "PENDING" ? USERS_COPY.drawer.revoke : USERS_COPY.drawer.remove}
                </Button>
            ) : null}
        </div>
    );
}
