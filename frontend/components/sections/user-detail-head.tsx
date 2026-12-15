"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { UserAvatar } from "@/components/features/user-avatar";
import { UserDetailActions } from "@/components/features/user-detail-actions";
import { UserRoleMenu } from "@/components/features/user-role-menu";
import { UserStatusMenu } from "@/components/features/user-status-menu";
import { USER_DETAIL_COPY } from "@/lib/dashboard/user-detail-copy";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import { userContact } from "@/lib/users/format";
import type { UserDetailState } from "@/lib/hooks/use-user-detail";
import type { UserRowActions } from "@/lib/types/users";
import { DEVL_ICONS, DEVL_ICON_STROKE } from "@/lib/ui/admin-users-icons";
import { USER_DETAIL_ACTIONS, USER_DETAIL_BACK, USER_DETAIL_HEAD } from "@/lib/ui/user-detail";

type UserDetailHeadProps = { state: UserDetailState; self: boolean; back: string; actions: UserRowActions };

export function UserDetailHead({ state, self, back, actions }: UserDetailHeadProps) {
    const { user, name } = state;
    return (
        <div className="flex flex-col gap-4">
            <Link href={back} className={USER_DETAIL_BACK}>
                <HugeiconsIcon icon={DEVL_ICONS.back} strokeWidth={DEVL_ICON_STROKE} aria-hidden="true" />
                {USER_DETAIL_COPY.back}
            </Link>
            <div className={USER_DETAIL_HEAD}>
                <div className="flex min-w-0 items-center gap-4">
                    <UserAvatar user={user} size={14} />
                    <div className="flex min-w-0 flex-col gap-1">
                        <h1 className="truncate font-heading text-h3 font-semibold tracking-tight" title={name}>
                            {name}
                        </h1>
                        <span className="truncate text-muted-foreground">{user.fullName ? userContact(user) : USERS_COPY.table.notJoined}</span>
                        <span className="flex flex-wrap items-center gap-2">
                            <UserRoleMenu user={user} self={false} onChange={state.role} />
                            <UserStatusMenu user={user} onChange={state.status} />
                        </span>
                    </div>
                </div>
                <UserDetailActions user={user} actions={actions} canRemove={!self} className={USER_DETAIL_ACTIONS} />
            </div>
            {self ? <p className="text-caption text-muted-foreground">{USER_DETAIL_COPY.selfNoDelete}</p> : null}
        </div>
    );
}
