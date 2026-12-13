"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { UserRolePill } from "@/components/features/user-role-pill";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import type { ConsoleUser, UserRole } from "@/lib/types/users";
import { DEVL_RING } from "@/lib/ui/admin-users";
import { DEVL_ICONS, DEVL_ICON_STROKE } from "@/lib/ui/admin-users-icons";
import { USERS_ROLES } from "@/lib/users/constants";
import { userLabel } from "@/lib/users/format";
import { cn } from "@/lib/utils/cn";

type UserRoleMenuProps = { user: ConsoleUser; self: boolean; align?: "start" | "end"; onChange: (role: UserRole) => void };

const isRole = (value: unknown): value is UserRole => USERS_ROLES.some((role) => role === value);

export function UserRoleMenu({ user, self, align = "start", onChange }: UserRoleMenuProps) {
    if (self) return <UserRolePill role={user.role} />;
    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                aria-label={USERS_COPY.roleFor(userLabel(user), USERS_COPY.roles[user.role].label)}
                className={cn(
                    "group/role relative inline-flex cursor-pointer items-center gap-1 rounded-full after:absolute after:-inset-x-1 after:-inset-y-2 after:content-['']",
                    DEVL_RING,
                )}
            >
                <UserRolePill role={user.role} />
                <HugeiconsIcon
                    icon={DEVL_ICONS.chevronDown}
                    strokeWidth={DEVL_ICON_STROKE}
                    aria-hidden="true"
                    className="size-3.5 text-muted-foreground opacity-0 transition-opacity duration-(--durations-fast) group-hover/role:opacity-100 group-focus-visible/role:opacity-100 group-data-popup-open/role:opacity-100 pointer-coarse:opacity-100"
                />
            </DropdownMenuTrigger>
            <DropdownMenuContent align={align} className="w-64">
                <DropdownMenuRadioGroup value={user.role} onValueChange={(value) => isRole(value) && value !== user.role && onChange(value)}>
                    {USERS_ROLES.map((role) => (
                        <DropdownMenuRadioItem key={role} value={role} className="h-auto min-h-9">
                            <span className="flex flex-col py-0.5">
                                <span className="font-medium">{USERS_COPY.roles[role].label}</span>
                                <span className="text-caption text-pretty text-muted-foreground">{USERS_COPY.roles[role].description}</span>
                            </span>
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
