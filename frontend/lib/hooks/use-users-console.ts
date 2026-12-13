import { useOptimistic, useState, useTransition } from "react";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import { useBarToast } from "@/lib/hooks/use-bar-toast";
import { useRemoveUsers } from "@/lib/hooks/use-remove-users";
import { useUpdateUsers } from "@/lib/hooks/use-update-users";
import type { ConsoleUser } from "@/lib/types/users";
import type { UserPatch } from "@/lib/users/mutations";

type Patch = { ids: string[]; patch: UserPatch };

const applyPatch = (rows: ConsoleUser[], { ids, patch }: Patch) =>
    rows.map((row) => (ids.includes(row.id) ? { ...row, ...patch } : row));

export const useUsersConsole = (users: ConsoleUser[], currentUserId: string) => {
    const { toast, say } = useBarToast();
    const update = useUpdateUsers();
    const remove = useRemoveUsers();
    const [rows, patchRows] = useOptimistic(users, applyPatch);
    const [, startTransition] = useTransition();
    const [selected, setSelected] = useState<string[]>([]);
    const [confirm, setConfirm] = useState<string[] | null>(null);

    const visibleIds = rows.filter((row) => row.id !== currentUserId).map((row) => row.id);
    const selectedVisible = selected.filter((id) => visibleIds.includes(id));

    const change = (ids: string[], patch: UserPatch, done: string) => {
        if (ids.length === 0) return;
        startTransition(async () => {
            patchRows({ ids, patch });
            const outcome = await update.mutateAsync({ ids, patch }).catch(() => null);
            say(outcome && outcome.failed.length === 0 ? done : USERS_COPY.toast.failed, outcome?.failed.length === 0 ? "done" : "failed");
        });
    };

    const removeNow = (ids: string[]) =>
        startTransition(async () => {
            const outcome = await remove.mutateAsync(ids).catch(() => null);
            setConfirm(null);
            if (!outcome || outcome.done.length === 0) return say(USERS_COPY.toast.failed, "failed");
            setSelected((current) => current.filter((id) => !outcome.done.includes(id)));
            say(outcome.done.length === 1 ? USERS_COPY.toast.removedOne : USERS_COPY.toast.removedMany(outcome.done.length));
        });

    const toggle = (id: string, on: boolean) => setSelected((current) => (on ? [...current, id] : current.filter((x) => x !== id)));

    return {
        rows,
        toast,
        say,
        selected,
        selectedVisible,
        visibleIds,
        setSelected,
        toggle,
        confirm,
        setConfirm,
        change,
        removeNow,
        removing: remove.isPending,
    };
};

export type UsersConsoleState = ReturnType<typeof useUsersConsole>;
