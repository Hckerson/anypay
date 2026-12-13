"use client";

import { motion } from "motion/react";
import { useRef, type KeyboardEvent } from "react";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import type { UsersQuery, UsersStatusTab } from "@/lib/types/users";
import { DEVL_SPRING, DEVL_TAB, DEVL_TAB_PILL } from "@/lib/ui/admin-users";
import { USERS_TABS } from "@/lib/users/constants";
import { filterHref } from "@/lib/users/query";
import { cn } from "@/lib/utils/cn";

type UserStatusTabsProps = {
    query: UsersQuery;
    counts: Record<UsersStatusTab, number> | null;
    reduce: boolean;
    onNavigate: (href: string) => void;
};

const ARROWS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

export function UserStatusTabs({ query, counts, reduce, onNavigate }: UserStatusTabsProps) {
    const current: UsersStatusTab = query.status ?? "all";
    const list = useRef<HTMLDivElement>(null);
    const choose = (tab: UsersStatusTab) => onNavigate(filterHref(query, { status: tab === "all" ? undefined : tab }));

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const step = ARROWS[event.key];
        const edge = event.key === "Home" ? 0 : event.key === "End" ? USERS_TABS.length - 1 : null;
        if (step === undefined && edge === null) return;
        event.preventDefault();
        const index = edge ?? (USERS_TABS.indexOf(current) + step + USERS_TABS.length) % USERS_TABS.length;
        list.current?.querySelectorAll<HTMLButtonElement>("[role=tab]")[index]?.focus();
        choose(USERS_TABS[index]);
    };

    return (
        <div ref={list} aria-label={USERS_COPY.tabs.label} className="relative flex w-fit items-center gap-0.5 rounded-lg bg-muted p-0.5" role="tablist" onKeyDown={onKeyDown}>
            {USERS_TABS.map((tab) => {
                const on = tab === current;
                return (
                    <button key={tab} type="button" role="tab" aria-selected={on} tabIndex={on ? 0 : -1} className={DEVL_TAB} onClick={() => choose(tab)}>
                        {on ? <motion.span className={DEVL_TAB_PILL} layoutId="users-status-tab" transition={reduce ? { duration: 0 } : DEVL_SPRING} /> : null}
                        <span className={cn("relative transition-colors duration-(--durations-fast)", on ? "text-foreground" : "text-muted-foreground")}>{USERS_COPY.tabs[tab === "all" ? "all" : tab]}</span>
                        {counts ? (
                            <span className={cn("relative text-caption tabular-nums", on ? "text-foreground/70" : "text-muted-foreground")}>{counts[tab]}</span>
                        ) : null}
                    </button>
                );
            })}
        </div>
    );
}
