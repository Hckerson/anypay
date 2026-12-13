"use client";

import { UserDetailDrawer } from "@/components/features/user-detail-drawer";
import { UserRemoveConfirm } from "@/components/features/user-remove-confirm";
import { UsersEmpty } from "@/components/features/users-empty";
import { UsersBottomBar } from "@/components/sections/users-bottom-bar";
import { UsersControls } from "@/components/sections/users-controls";
import { UsersList } from "@/components/sections/users-list";
import { UsersPager } from "@/components/sections/users-pager";
import { UsersTable } from "@/components/sections/users-table";
import { USERS_COPY, USERS_LIVE } from "@/lib/dashboard/constants";
import { useCreateOpen } from "@/lib/hooks/use-create-open";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { useUsersConsole } from "@/lib/hooks/use-users-console";
import { useUsersNav } from "@/lib/hooks/use-users-nav";
import type { UserRowActions, UsersPage, UsersQuery, UsersStatusTab } from "@/lib/types/users";
import { DEVL_CARD } from "@/lib/ui/admin-users";
import { userLabel } from "@/lib/users/format";
import { currentPage, pageCount } from "@/lib/users/query";
import { cn } from "@/lib/utils/cn";

type UsersConsoleProps = { page: UsersPage; query: UsersQuery; counts: Record<UsersStatusTab, number> | null; currentUserId: string };

export function UsersConsole({ page, query, counts, currentUserId }: UsersConsoleProps) {
    const reduce = usePrefersReducedMotion();
    const { go, pending, detailId, setDetail } = useUsersNav();
    const [createOpen, setCreateOpen] = useCreateOpen();
    const state = useUsersConsole(page.users, currentUserId);
    const { rows, selectedVisible, visibleIds, setSelected, confirm, setConfirm, change, removeNow, toggle, say } = state;
    const allChecked = visibleIds.length > 0 && selectedVisible.length === visibleIds.length;
    const someChecked = selectedVisible.length > 0 && !allChecked;
    const detail = rows.find((row) => row.id === detailId) ?? null;
    const toast = USERS_COPY.toast;

    const actions: UserRowActions = {
        view: (id) => setDetail(id),
        resend: () => say(toast.inviteNotSent),
        role: (user, role) => change([user.id], { role }, toast.role(userLabel(user), USERS_COPY.roles[role].label)),
        status: (user, status) => change([user.id], { status }, status === "SUSPENDED" ? toast.suspended(userLabel(user)) : toast.reactivated(userLabel(user))),
        remove: (ids) => setConfirm(ids),
        select: toggle,
    };
    const shared = { rows, query, currentUserId, selected: selectedVisible, allChecked, someChecked, reduce, actions, onNavigate: go };
    const onSelectAll = (on: boolean) => setSelected(on ? visibleIds : []);

    return (
        <div className="flex flex-col gap-5">
            <UsersControls query={query} counts={counts} reduce={reduce} onNavigate={go} />
            <div aria-busy={pending} className={cn(DEVL_CARD, "transition-opacity duration-(--durations-fast)", pending && "opacity-70")}>
                <UsersList {...shared} total={page.total} onSelectAll={onSelectAll} />
                <UsersTable {...shared} onSelectAll={onSelectAll} />
                {rows.length === 0 ? <UsersEmpty query={query} total={page.total} onNavigate={go} onCreate={() => setCreateOpen(true)} /> : null}
            </div>
            <UsersPager query={query} total={page.total} />
            <p role="status" className="sr-only">
                {`${USERS_LIVE.results(page.total)}. ${USERS_LIVE.page(currentPage(query.offset, query.limit), pageCount(page.total, query.limit))}`}
            </p>
            <UsersBottomBar
                state={state}
                selected={rows.filter((row) => selectedVisible.includes(row.id))}
                showBulk={!detail && !confirm && !createOpen}
                reduce={reduce}
            />
            <UserDetailDrawer user={detail} self={detail?.id === currentUserId} reduce={reduce} actions={actions} onClose={() => setDetail(null)} />
            <UserRemoveConfirm
                names={confirm ? rows.filter((row) => confirm.includes(row.id)).map(userLabel) : null}
                busy={state.removing}
                onCancel={() => setConfirm(null)}
                onConfirm={() => {
                    if (!confirm) return;
                    if (detailId && confirm.includes(detailId)) setDetail(null);
                    removeNow(confirm);
                }}
            />
        </div>
    );
}
