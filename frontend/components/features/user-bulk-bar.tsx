"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { motion } from "motion/react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import type { ConsoleUser, UserRole } from "@/lib/types/users";
import { DEVL_BAR_BUTTON, DEVL_BAR_SURFACE, devlBarMotion } from "@/lib/ui/admin-users";
import { DEVL_ICONS, DEVL_ICON_STROKE } from "@/lib/ui/admin-users-icons";
import { USERS_ROLES } from "@/lib/users/constants";
import { cn } from "@/lib/utils/cn";

type UserBulkBarProps = {
    selected: ConsoleUser[];
    reduce: boolean;
    onRole: (role: UserRole) => void;
    onResend: () => void;
    onSuspend: () => void;
    onRemove: () => void;
    onClear: () => void;
};

const icon = (name: keyof typeof DEVL_ICONS, className = "size-3.5 opacity-80") => (
    <HugeiconsIcon icon={DEVL_ICONS[name]} strokeWidth={DEVL_ICON_STROKE} className={className} aria-hidden="true" />
);

export function UserBulkBar({ selected, reduce, onRole, onResend, onSuspend, onRemove, onClear }: UserBulkBarProps) {
    const copy = USERS_COPY.bulk;
    return (
        <motion.div
            {...devlBarMotion(reduce)}
            aria-label={copy.label}
            role="toolbar"
            className={cn(DEVL_BAR_SURFACE, "pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto p-1 [scrollbar-width:none]")}
        >
            <span className="flex h-8 shrink-0 items-center gap-2 ps-2.5 pe-1.5 font-medium">
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary-foreground px-1.5 text-caption text-primary tabular-nums dark:bg-primary dark:text-primary-foreground">
                    {selected.length}
                </span>
                <span className="hidden @md:inline">{copy.selected}</span>
            </span>
            <span aria-hidden="true" className="h-5 w-px shrink-0 bg-primary-foreground/20 dark:bg-foreground/6" />
            <DropdownMenu>
                <DropdownMenuTrigger className={DEVL_BAR_BUTTON}>
                    {icon("userCog")} {copy.role}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="center" side="top" sideOffset={8} className="min-w-40">
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>{copy.changeRoleTo}</DropdownMenuLabel>
                        {USERS_ROLES.map((role) => (
                            <DropdownMenuItem key={role} onClick={() => onRole(role)}>
                                {USERS_COPY.roles[role].label}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
            {selected.some((user) => user.status === "PENDING") ? (
                <button type="button" className={DEVL_BAR_BUTTON} onClick={onResend}>
                    {icon("send")} {copy.resend}
                </button>
            ) : null}
            <button type="button" className={DEVL_BAR_BUTTON} onClick={onSuspend}>
                {icon("userBlock")} {copy.suspend}
            </button>
            <button type="button" className={cn(DEVL_BAR_BUTTON, "hover:bg-error hover:text-text-inverse dark:hover:bg-error dark:hover:text-text-inverse")} onClick={onRemove}>
                {icon("userRemove")} {copy.remove}
            </button>
            <button type="button" aria-label={copy.clear} className={cn(DEVL_BAR_BUTTON, "w-8 justify-center px-0 pointer-coarse:w-11")} onClick={onClear}>
                {icon("close", "size-4")}
            </button>
        </motion.div>
    );
}
