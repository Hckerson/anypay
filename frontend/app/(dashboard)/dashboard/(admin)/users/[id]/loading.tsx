import { UserDetailSkeleton } from "@/components/features/user-detail-skeleton";
import { USERS_FRAME, USERS_FRAME_OUTER } from "@/lib/ui/admin-users";

export default function UserLoading() {
    return (
        <div className={USERS_FRAME_OUTER}>
            <div className={USERS_FRAME}>
                <UserDetailSkeleton />
            </div>
        </div>
    );
}
