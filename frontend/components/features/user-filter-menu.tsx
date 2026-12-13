"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/constants";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import type { UsersQuery } from "@/lib/types/users";
import { DEVL_PRESS } from "@/lib/ui/admin-users";
import { DEVL_ICONS, DEVL_ICON_STROKE } from "@/lib/ui/admin-users-icons";
import { USERS_ROLES } from "@/lib/users/constants";
import { filterCount, filterHref, toggleRole } from "@/lib/users/query";
import { cn } from "@/lib/utils/cn";

type UserFilterMenuProps = { query: UsersQuery; reduce: boolean; onNavigate: (href: string) => void };

export function UserFilterMenu({ query, reduce, onNavigate }: UserFilterMenuProps) {
    const count = filterCount(query);
    const copy = USERS_COPY.filter;
    return (
        <DropdownMenu>
            <DropdownMenuTrigger aria-label={count ? copy.active(count) : copy.label} render={<Button className={cn("relative", DEVL_PRESS)} size="sm" variant="outline" />}>
                <HugeiconsIcon icon={DEVL_ICONS.filter} strokeWidth={DEVL_ICON_STROKE} aria-hidden="true" />
                <span className="hidden @md:inline">{copy.label}</span>
                <AnimatePresence initial={false}>
                    {count > 0 ? (
                        <motion.span
                            animate={{ opacity: 1, scale: 1 }}
                            className="absolute -top-1.5 -right-1.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-micro font-medium tracking-normal text-primary-foreground tabular-nums ring-2 ring-background"
                            exit={{ opacity: 0, scale: 0.95 }}
                            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
                            transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE.out }}
                        >
                            {count}
                        </motion.span>
                    ) : null}
                </AnimatePresence>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52 min-w-52">
                <DropdownMenuGroup>
                    <DropdownMenuLabel>{copy.role}</DropdownMenuLabel>
                    {USERS_ROLES.map((role) => (
                        <DropdownMenuCheckboxItem
                            key={role}
                            checked={query.roles.includes(role)}
                            onCheckedChange={(on) => onNavigate(filterHref(query, { roles: toggleRole(query.roles, role, on) }))}
                        >
                            {USERS_COPY.roles[role].label}
                        </DropdownMenuCheckboxItem>
                    ))}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                    <DropdownMenuLabel>{copy.security}</DropdownMenuLabel>
                    <DropdownMenuCheckboxItem checked={query.noTwoFactor} onCheckedChange={(on) => onNavigate(filterHref(query, { noTwoFactor: on }))}>
                        {copy.twoFactorOff}
                    </DropdownMenuCheckboxItem>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
