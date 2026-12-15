import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { USER_DETAIL_COPY } from "@/lib/dashboard/user-detail-copy";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import { useRemoveUsers } from "@/lib/hooks/use-remove-users";
import { useUpdateUsers } from "@/lib/hooks/use-update-users";
import type { ConsoleUser, SelfChangeKind, UserRole, UserStatus } from "@/lib/types/users";
import { userLabel } from "@/lib/users/format";
import { NOT_FOUND_STATUS, selfChangeKind, type UserPatch } from "@/lib/users/mutations";
import { sayUsers } from "@/lib/users/toast-store";

type SelfChange = { kind: SelfChangeKind; patch: UserPatch; done: string };

const applyPatch = (user: ConsoleUser, patch: UserPatch): ConsoleUser => ({ ...user, ...patch });

const statusToast = (status: UserStatus, name: string) => {
    if (status === "SUSPENDED") return USERS_COPY.toast.suspended(name);
    if (status === "PENDING") return USER_DETAIL_COPY.pendingToast(name);
    return USERS_COPY.toast.reactivated(name);
};

export const useUserDetail = (user: ConsoleUser, self: boolean, back: string) => {
    const router = useRouter();
    const update = useUpdateUsers();
    const remove = useRemoveUsers();
    const [shown, patchShown] = useOptimistic(user, applyPatch);
    const [, startTransition] = useTransition();
    const [selfChange, setSelfChange] = useState<SelfChange | null>(null);
    const [removeOpen, setRemoveOpen] = useState(false);
    const [removeError, setRemoveError] = useState<string | null>(null);
    const name = userLabel(user);

    const save = (patch: UserPatch, done: string) =>
        startTransition(async () => {
            patchShown(patch);
            const outcome = await update.mutateAsync({ ids: [user.id], patch }).catch(() => null);
            const ok = outcome !== null && outcome.failed.length === 0;
            sayUsers(ok ? done : USERS_COPY.toast.failed, ok ? "done" : "failed");
        });

    const change = (patch: UserPatch, done: string) => {
        const kind = selfChangeKind(self, shown, patch);
        if (kind) setSelfChange({ kind, patch, done });
        else save(patch, done);
    };

    const confirmSelf = () => {
        if (!selfChange) return;
        save(selfChange.patch, selfChange.done);
        setSelfChange(null);
    };

    const openRemove = (open: boolean) => {
        setRemoveError(null);
        setRemoveOpen(open);
    };

    const removeNow = () =>
        startTransition(async () => {
            setRemoveError(null);
            const failure = await remove.mutateAsync([user.id]).then(
                () => null,
                (error: unknown) => (error instanceof Error ? error : new Error(USERS_COPY.toast.failed)),
            );
            if (failure && failure.cause !== NOT_FOUND_STATUS) return setRemoveError(failure.message);
            sayUsers(failure ? USER_DETAIL_COPY.remove.gone : USER_DETAIL_COPY.remove.removed(name));
            router.push(back);
        });

    return {
        user: shown,
        name,
        role: (role: UserRole) => change({ role }, USERS_COPY.toast.role(name, USERS_COPY.roles[role].label)),
        status: (status: UserStatus) => change({ status }, statusToast(status, name)),
        selfChange: selfChange?.kind ?? null,
        cancelSelf: () => setSelfChange(null),
        confirmSelf,
        removeOpen,
        openRemove,
        removeNow,
        removing: remove.isPending,
        removeError,
    };
};

export type UserDetailState = ReturnType<typeof useUserDetail>;
