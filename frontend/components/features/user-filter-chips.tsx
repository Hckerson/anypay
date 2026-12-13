"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/constants";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import type { UsersQuery } from "@/lib/types/users";
import { DEVL_CHIP, DEVL_PRESS } from "@/lib/ui/admin-users";
import { DEVL_ICONS, DEVL_ICON_STROKE } from "@/lib/ui/admin-users-icons";
import { filterCount, filterHref, toggleRole } from "@/lib/users/query";

type UserFilterChipsProps = { query: UsersQuery; onNavigate: (href: string) => void };

const close = <HugeiconsIcon icon={DEVL_ICONS.close} strokeWidth={DEVL_ICON_STROKE} className="size-3.5 text-muted-foreground" aria-hidden="true" />;

export function UserFilterChips({ query, onNavigate }: UserFilterChipsProps) {
    const copy = USERS_COPY.filter;
    return (
        <AnimatePresence initial={false}>
            {filterCount(query) > 0 ? (
                <motion.div
                    animate={{ opacity: 1, height: "auto" }}
                    className="-mt-2 overflow-hidden"
                    exit={{ opacity: 0, height: 0 }}
                    initial={{ opacity: 0, height: 0 }}
                    transition={{ duration: MOTION_DURATION.normal, ease: MOTION_EASE.out }}
                >
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        {query.roles.map((role) => (
                            <button
                                key={role}
                                type="button"
                                aria-label={copy.removeRole(USERS_COPY.roles[role].label)}
                                className={DEVL_CHIP}
                                onClick={() => onNavigate(filterHref(query, { roles: toggleRole(query.roles, role, false) }))}
                            >
                                <span className="text-muted-foreground">{copy.chipRole}</span> {USERS_COPY.roles[role].label}
                                {close}
                            </button>
                        ))}
                        {query.noTwoFactor ? (
                            <button type="button" aria-label={copy.removeTwoFactor} className={DEVL_CHIP} onClick={() => onNavigate(filterHref(query, { noTwoFactor: false }))}>
                                {copy.chipTwoFactor}
                                {close}
                            </button>
                        ) : null}
                        <Button className={DEVL_PRESS} size="xs" variant="ghost" onClick={() => onNavigate(filterHref(query, { roles: [], noTwoFactor: false }))}>
                            {copy.clearAll}
                        </Button>
                    </div>
                </motion.div>
            ) : null}
        </AnimatePresence>
    );
}
