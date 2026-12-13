"use client";

import { UsersRegionError } from "@/components/features/users-region-error";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import { REQUEST_FAILED } from "@/lib/constants";
import { USERS_FRAME, USERS_FRAME_OUTER } from "@/lib/ui/admin-users";

export default function UsersError({ unstable_retry: retry }: { error: Error; unstable_retry: () => void }) {
    return (
        <div className={USERS_FRAME_OUTER}>
            <div className={USERS_FRAME}>
                <UsersRegionError title={USERS_COPY.error.users} message={REQUEST_FAILED} onRetry={retry} />
            </div>
        </div>
    );
}
