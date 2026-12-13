"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "next/navigation";
import { UserCreateDialog } from "@/components/features/user-create-dialog";
import { Button } from "@/components/ui/button";
import type { UserResponseDto } from "@/lib/contract/schemas";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import { useCreateOpen } from "@/lib/hooks/use-create-open";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { DEVL_PRESS } from "@/lib/ui/admin-users";
import { DEVL_ICONS, DEVL_ICON_STROKE } from "@/lib/ui/admin-users-icons";
import { AFTER_CREATE_SORT } from "@/lib/users/constants";
import { parseUsersQuery, usersHref } from "@/lib/users/query";
import { sayUsers } from "@/lib/users/toast-store";
import { cn } from "@/lib/utils/cn";

const addIcon = <HugeiconsIcon icon={DEVL_ICONS.userAdd} strokeWidth={DEVL_ICON_STROKE} aria-hidden="true" />;

export function UsersTitle() {
    const [open, setOpen] = useCreateOpen();
    const reduce = usePrefersReducedMotion();
    const router = useRouter();

    const onCreated = (user: UserResponseDto) => {
        setOpen(false);
        sayUsers(USERS_COPY.toast.created(user.fullName));
        router.push(usersHref(parseUsersQuery({}), AFTER_CREATE_SORT), { scroll: false });
    };

    return (
        <div className="flex flex-wrap items-center gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
                <h1 className="font-heading text-h3 font-semibold tracking-tight text-balance">{USERS_COPY.title}</h1>
                <p className="text-pretty text-muted-foreground">{USERS_COPY.description}</p>
            </div>
            <Button aria-label={USERS_COPY.create} className={cn("@5xl:hidden", DEVL_PRESS)} size="icon-sm" onClick={() => setOpen(true)}>
                {addIcon}
            </Button>
            <Button className={cn("hidden @5xl:inline-flex", DEVL_PRESS)} size="sm" onClick={() => setOpen(true)}>
                {addIcon} {USERS_COPY.create}
            </Button>
            <UserCreateDialog open={open} reduce={reduce} onOpenChange={setOpen} onCreated={onCreated} />
        </div>
    );
}
