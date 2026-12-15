"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { UserStatusTag } from "@/components/features/user-status-tag";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { USER_DETAIL_COPY } from "@/lib/dashboard/user-detail-copy";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import type { ConsoleUser, UserStatus } from "@/lib/types/users";
import { DEVL_RING } from "@/lib/ui/admin-users";
import { DEVL_ICONS, DEVL_ICON_STROKE } from "@/lib/ui/admin-users-icons";
import { USERS_STATUSES } from "@/lib/users/constants";
import { userLabel } from "@/lib/users/format";
import { cn } from "@/lib/utils/cn";

type UserStatusMenuProps = { user: ConsoleUser; align?: "start" | "end"; onChange: (status: UserStatus) => void };

const isStatus = (value: unknown): value is UserStatus => USERS_STATUSES.some((status) => status === value);

export function UserStatusMenu({ user, align = "start", onChange }: UserStatusMenuProps) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                aria-label={USER_DETAIL_COPY.statusFor(userLabel(user), USERS_COPY.status[user.status])}
                className={cn(
                    "group/status relative inline-flex h-6 cursor-pointer items-center gap-1 rounded-full px-1 after:absolute after:-inset-x-1 after:-inset-y-2 after:content-['']",
                    DEVL_RING,
                )}
            >
                <UserStatusTag status={user.status} />
                <HugeiconsIcon
                    icon={DEVL_ICONS.chevronDown}
                    strokeWidth={DEVL_ICON_STROKE}
                    aria-hidden="true"
                    className="size-3.5 text-muted-foreground opacity-0 transition-opacity duration-(--durations-fast) group-hover/status:opacity-100 group-focus-visible/status:opacity-100 group-data-popup-open/status:opacity-100 pointer-coarse:opacity-100"
                />
            </DropdownMenuTrigger>
            <DropdownMenuContent align={align} className="w-64">
                <DropdownMenuRadioGroup
                    aria-label={USER_DETAIL_COPY.statusMenu}
                    value={user.status}
                    onValueChange={(value) => isStatus(value) && value !== user.status && onChange(value)}
                >
                    {USERS_STATUSES.map((status) => (
                        <DropdownMenuRadioItem key={status} value={status} className="h-auto min-h-9">
                            <span className="flex flex-col py-0.5">
                                <span className="font-medium">{USERS_COPY.status[status]}</span>
                                <span className="text-caption text-pretty text-muted-foreground">{USER_DETAIL_COPY.statuses[status]}</span>
                            </span>
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
