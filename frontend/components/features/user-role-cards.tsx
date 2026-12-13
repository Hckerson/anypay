"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { useRef, type KeyboardEvent } from "react";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import type { UserRole } from "@/lib/types/users";
import { DEVL_ROLE_CARD } from "@/lib/ui/admin-users";
import { DEVL_ICONS } from "@/lib/ui/admin-users-icons";
import { USERS_ROLES } from "@/lib/users/constants";
import { cn } from "@/lib/utils/cn";

type UserRoleCardsProps = { value: UserRole; labelId: string; onChange: (role: UserRole) => void };

export function UserRoleCards({ value, labelId, onChange }: UserRoleCardsProps) {
    const group = useRef<HTMLDivElement>(null);
    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        if (step === undefined) return;
        event.preventDefault();
        const index = (USERS_ROLES.indexOf(value) + step + USERS_ROLES.length) % USERS_ROLES.length;
        onChange(USERS_ROLES[index]);
        group.current?.querySelectorAll<HTMLButtonElement>("[role=radio]")[index]?.focus();
    };
    return (
        <div ref={group} aria-labelledby={labelId} className="grid grid-cols-1 gap-2 @lg:grid-cols-2" role="radiogroup" onKeyDown={onKeyDown}>
            {USERS_ROLES.map((role) => {
                const on = value === role;
                return (
                    <button
                        key={role}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        tabIndex={on ? 0 : -1}
                        className={cn(DEVL_ROLE_CARD, on ? "border-foreground/40 bg-wash-active" : "hover:bg-wash-hover")}
                        onClick={() => onChange(role)}
                    >
                        <span className="flex items-center justify-between font-medium">
                            {USERS_COPY.roles[role].label}
                            <span
                                className={cn(
                                    "flex size-4 items-center justify-center rounded-full border transition-colors duration-(--durations-fast)",
                                    on ? "border-primary bg-primary text-primary-foreground" : "border-foreground/10 dark:border-foreground/8",
                                )}
                            >
                                {on ? <HugeiconsIcon icon={DEVL_ICONS.check} strokeWidth={3} className="size-2.5" aria-hidden="true" /> : null}
                            </span>
                        </span>
                        <span className="text-caption leading-4 text-pretty text-muted-foreground">{USERS_COPY.roles[role].description}</span>
                    </button>
                );
            })}
        </div>
    );
}
