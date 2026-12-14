"use client";

import { AnimatePresence } from "motion/react";
import { UserBarToast } from "@/components/features/user-bar-toast";
import { UserBulkBar } from "@/components/features/user-bulk-bar";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import type { UsersConsoleState } from "@/lib/hooks/use-users-console";
import type { ConsoleUser } from "@/lib/types/users";

type UsersBottomBarProps = { state: UsersConsoleState; selected: ConsoleUser[]; showBulk: boolean; reduce: boolean };

export function UsersBottomBar({ state, selected, showBulk, reduce }: UsersBottomBarProps) {
    const { toast, say, change, setConfirm, setSelected } = state;
    const ids = selected.map((user) => user.id);
    const suspend = () => {
        const active = selected.filter((user) => user.status === "ACTIVE").map((user) => user.id);
        if (active.length === 0) return say(USERS_COPY.toast.nobodyToSuspend);
        change(active, { status: "SUSPENDED" }, USERS_COPY.toast.bulkSuspended(active.length));
    };
    return (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-(--z-indices-popover) flex justify-center px-3">
            <AnimatePresence initial={false} mode="popLayout">
                {showBulk && selected.length > 0 ? (
                    <UserBulkBar
                        key="bulk"
                        selected={selected}
                        reduce={reduce}
                        onRole={(role) => change(ids, { role }, USERS_COPY.toast.bulkRole(ids.length, USERS_COPY.roles[role].label))}
                        onResend={() => say(USERS_COPY.toast.inviteNotSent)}
                        onSuspend={suspend}
                        onRemove={() => setConfirm(ids)}
                        onClear={() => setSelected([])}
                    />
                ) : toast ? (
                    <UserBarToast key={toast.id} toast={toast} reduce={reduce} />
                ) : null}
            </AnimatePresence>
            <p role="status" className="sr-only">
                {toast?.text ?? ""}
            </p>
        </div>
    );
}
