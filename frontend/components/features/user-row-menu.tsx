"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import type { ConsoleUser, UserStatus } from "@/lib/types/users";
import { DEVL_PRESS } from "@/lib/ui/admin-users";
import { DEVL_ICONS, DEVL_ICON_STROKE } from "@/lib/ui/admin-users-icons";
import { userLabel } from "@/lib/users/format";

type UserRowMenuProps = {
    user: ConsoleUser;
    self: boolean;
    onView: () => void;
    onResend: () => void;
    onStatus: (status: UserStatus) => void;
    onRemove: () => void;
};

const icon = (name: keyof typeof DEVL_ICONS) => <HugeiconsIcon icon={DEVL_ICONS[name]} strokeWidth={DEVL_ICON_STROKE} aria-hidden="true" />;

export function UserRowMenu({ user, self, onView, onResend, onStatus, onRemove }: UserRowMenuProps) {
    if (self) return <span className="block size-8" />;
    const copy = USERS_COPY.rowMenu;
    return (
        <DropdownMenu>
            <DropdownMenuTrigger aria-label={copy.label(userLabel(user))} render={<Button className={DEVL_PRESS} size="icon-xs" variant="ghost" />}>
                {icon("more")}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 min-w-48">
                <DropdownMenuItem onClick={onView}>
                    {icon("userCog")} {copy.view}
                </DropdownMenuItem>
                {user.status === "PENDING" ? (
                    <DropdownMenuItem onClick={onResend}>
                        {icon("send")} {copy.resend}
                    </DropdownMenuItem>
                ) : null}
                {user.status === "ACTIVE" ? (
                    <DropdownMenuItem onClick={() => onStatus("SUSPENDED")}>
                        {icon("userBlock")} {copy.suspend}
                    </DropdownMenuItem>
                ) : null}
                {user.status === "SUSPENDED" ? (
                    <DropdownMenuItem onClick={() => onStatus("ACTIVE")}>
                        {icon("userCheck")} {copy.reactivate}
                    </DropdownMenuItem>
                ) : null}
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={onRemove}>
                    {icon("userRemove")} {user.status === "PENDING" ? copy.revoke : copy.remove}
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
