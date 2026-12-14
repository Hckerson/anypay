import { UserTeams } from "@/components/features/user-teams";
import { UserTwoFactor } from "@/components/features/user-two-factor";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import type { ConsoleUser } from "@/lib/types/users";
import { DEVL_CARD } from "@/lib/ui/admin-users";
import { ago } from "@/lib/users/format";
import { cn } from "@/lib/utils/cn";

export function UserDetailFacts({ user }: { user: ConsoleUser }) {
    const copy = USERS_COPY.drawer;
    return (
        <dl className={cn(DEVL_CARD, "grid grid-cols-2 gap-x-4 gap-y-3 p-4 text-caption")}>
            <div className="flex flex-col gap-0.5">
                <dt className="text-muted-foreground">{user.status === "PENDING" ? copy.invited : copy.joined}</dt>
                <dd className="font-medium">
                    <time dateTime={user.createdAt}>{user.joined}</time>
                </dd>
            </div>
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
        </dl>
    );
}
