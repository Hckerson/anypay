import { HugeiconsIcon } from "@hugeicons/react";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import type { ConsoleUser } from "@/lib/types/users";
import { DEVL_ICONS, DEVL_ICON_STROKE } from "@/lib/ui/admin-users-icons";

export function UserTwoFactor({ user }: { user: Pick<ConsoleUser, "status" | "twoFactor"> }) {
    if (user.status === "PENDING") return <span className="text-caption text-muted-foreground">{USERS_COPY.table.notSet}</span>;
    if (user.twoFactor) {
        return (
            <span className="inline-flex items-center gap-1.5 text-caption">
                <HugeiconsIcon icon={DEVL_ICONS.shieldOn} strokeWidth={DEVL_ICON_STROKE} className="size-3.5 text-success" aria-hidden="true" />
                {USERS_COPY.twoFactor.on}
            </span>
        );
    }
    return (
        <span className="inline-flex items-center gap-1.5 text-caption text-warning">
            <HugeiconsIcon icon={DEVL_ICONS.shieldOff} strokeWidth={DEVL_ICON_STROKE} className="size-3.5" aria-hidden="true" />
            {USERS_COPY.twoFactor.off}
        </span>
    );
}
