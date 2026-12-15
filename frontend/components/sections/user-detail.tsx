"use client";

import { UserActivity } from "@/components/features/user-activity";
import { UserDeleteConfirm } from "@/components/features/user-delete-confirm";
import { UserDetailFacts } from "@/components/features/user-detail-facts";
import { UserDevices } from "@/components/features/user-devices";
import { UserSelfConfirm } from "@/components/features/user-self-confirm";
import { UserToastDock } from "@/components/features/user-toast-dock";
import { UserDetailHead } from "@/components/sections/user-detail-head";
import { USER_DETAIL_COPY } from "@/lib/dashboard/user-detail-copy";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { useUserDetail } from "@/lib/hooks/use-user-detail";
import type { ConsoleUser, UserRowActions } from "@/lib/types/users";
import { USER_DETAIL_COLUMN, USER_DETAIL_GRID, USER_DETAIL_RAIL } from "@/lib/ui/user-detail";
import { sayUsers } from "@/lib/users/toast-store";

type UserDetailProps = { user: ConsoleUser; self: boolean; back: string };

const ignore = () => undefined;

export function UserDetail({ user, self, back }: UserDetailProps) {
    const reduce = usePrefersReducedMotion();
    const state = useUserDetail(user, self, back);
    const shown = state.user;
    const actions: UserRowActions = {
        view: ignore,
        select: ignore,
        resend: () => sayUsers(USERS_COPY.toast.inviteNotSent),
        role: (_, role) => state.role(role),
        status: (_, status) => state.status(status),
        remove: () => state.openRemove(true),
    };
    return (
        <>
            <UserDetailHead state={state} self={self} back={back} actions={actions} />
            <div className={USER_DETAIL_GRID}>
                <section className={USER_DETAIL_COLUMN}>
                    <h2 className="sr-only">{USER_DETAIL_COPY.record}</h2>
                    <UserDetailFacts user={shown} full />
                    {shown.status === "ACTIVE" ? <UserDevices devices={shown.devices} /> : null}
                </section>
                <div className={USER_DETAIL_RAIL}>
                    <UserActivity activity={shown.activity} reduce={reduce} />
                </div>
            </div>
            <UserSelfConfirm kind={state.selfChange} onCancel={state.cancelSelf} onConfirm={state.confirmSelf} />
            <UserDeleteConfirm
                open={state.removeOpen}
                name={state.name}
                confirmBy={user.fullName ? "name" : user.email ? "email" : "wallet"}
                confirmText={user.fullName || user.email || user.walletAddress || ""}
                busy={state.removing}
                error={state.removeError}
                onOpenChange={state.openRemove}
                onConfirm={state.removeNow}
            />
            <UserToastDock reduce={reduce} />
        </>
    );
}
