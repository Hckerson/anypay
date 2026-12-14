import { UsersConsoleSkeleton } from "@/components/features/users-console-skeleton";
import { UsersStatsSkeleton } from "@/components/features/users-stats-skeleton";
import { UsersTitle } from "@/components/sections/users-title";
import { USERS_FRAME, USERS_FRAME_OUTER } from "@/lib/ui/admin-users";

export default function UsersLoading() {
    return (
        <div className={USERS_FRAME_OUTER}>
            <div className={USERS_FRAME}>
                <UsersTitle />
                <UsersStatsSkeleton />
                <UsersConsoleSkeleton />
            </div>
        </div>
    );
}
