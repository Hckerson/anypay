import { USERS_COPY } from "@/lib/dashboard/users-copy";
import type { UserStatus } from "@/lib/types/users";
import { DEVL_STATUS } from "@/lib/ui/admin-users";
import { cn } from "@/lib/utils/cn";

export function UserStatusTag({ status }: { status: UserStatus }) {
    const meta = DEVL_STATUS[status];
    return (
        <span className={cn("inline-flex items-center gap-1.5 text-caption", meta.text)}>
            <span aria-hidden="true" className={cn("size-1.5 rounded-full", meta.dot)} />
            {USERS_COPY.status[status]}
        </span>
    );
}
