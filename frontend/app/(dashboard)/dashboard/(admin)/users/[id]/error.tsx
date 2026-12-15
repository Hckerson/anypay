"use client";

import { UsersRegionError } from "@/components/features/users-region-error";
import { REQUEST_FAILED } from "@/lib/constants";
import { USER_DETAIL_COPY } from "@/lib/dashboard/user-detail-copy";
import { USERS_FRAME, USERS_FRAME_OUTER } from "@/lib/ui/admin-users";

export default function UserError({ unstable_retry: retry }: { error: Error; unstable_retry: () => void }) {
    return (
        <div className={USERS_FRAME_OUTER}>
            <div className={USERS_FRAME}>
                <UsersRegionError title={USER_DETAIL_COPY.error.title} message={REQUEST_FAILED} onRetry={retry} />
            </div>
        </div>
    );
}
