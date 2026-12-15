import { UserTeams } from "@/components/features/user-teams";
import { UserTwoFactor } from "@/components/features/user-two-factor";
import { USER_DETAIL_COPY } from "@/lib/dashboard/user-detail-copy";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import type { ConsoleUser } from "@/lib/types/users";
import { DEVL_CARD } from "@/lib/ui/admin-users";
import { ago, userContact } from "@/lib/users/format";
import { cn } from "@/lib/utils/cn";

export function UserDetailFacts({ user, full = false }: { user: ConsoleUser; full?: boolean }) {
    const copy = USERS_COPY.drawer;
    const more = USER_DETAIL_COPY.facts;
    return (
        <dl className={cn(DEVL_CARD, "grid grid-cols-2 gap-x-4 gap-y-3 p-4 text-caption")}>
            {full ? (
                <>
                    <div className="col-span-2 flex min-w-0 flex-col gap-0.5">
                        <dt className="text-muted-foreground">{more.email}</dt>
                        <dd className="truncate font-medium" title={user.email ?? user.walletAddress ?? undefined}>
                            {userContact(user)}
                        </dd>
                    </div>
                    <div className="flex min-w-0 flex-col gap-0.5">
                        <dt className="text-muted-foreground">{more.phone}</dt>
                        <dd className="truncate font-medium tabular-nums">{user.phoneNumber ?? USERS_COPY.table.notSet}</dd>
                    </div>
                </>
            ) : null}
            <div className="flex flex-col gap-0.5">
                <dt className="text-muted-foreground">{user.status === "PENDING" ? copy.invited : copy.joined}</dt>
                <dd className="font-medium">
                    <time dateTime={user.createdAt}>{user.joined}</time>
                </dd>
            </div>
            {full ? (
                <div className="flex flex-col gap-0.5">
                    <dt className="text-muted-foreground">{more.updated}</dt>
                    <dd className="font-medium">
                        <time dateTime={user.updatedAt}>{user.updated}</time>
                    </dd>
                </div>
            ) : null}
            <div className="flex flex-col gap-0.5">
                <dt className="text-muted-foreground">{USERS_COPY.table.lastActive}</dt>
                <dd className="font-medium tabular-nums">
                    {user.lastActive ? <time dateTime={user.lastActive}>{ago(user.minutesSinceActive)}</time> : ago(null)}
                </dd>
            </div>
            <div className="flex flex-col gap-0.5">
                <dt className="text-muted-foreground">{copy.twoFactor}</dt>
                <dd>
                    <UserTwoFactor user={user} />
                </dd>
            </div>
            <div className="flex flex-col gap-0.5">
                <dt className="text-muted-foreground">{copy.location}</dt>
                <dd className="truncate font-medium">{user.location ?? USERS_COPY.table.notSet}</dd>
            </div>
            <div className="col-span-2 flex flex-col gap-1.5">
                <dt className="text-muted-foreground">{USERS_COPY.table.teams}</dt>
                <dd>
                    <UserTeams teams={user.teams} all />
                </dd>
            </div>
            {full ? (
                <div className="col-span-2 flex flex-col gap-0.5">
                    <dt className="text-muted-foreground">{more.bio}</dt>
                    <dd className="font-medium text-pretty wrap-break-word">{user.bio ?? USERS_COPY.table.notSet}</dd>
                </div>
            ) : null}
        </dl>
    );
}
