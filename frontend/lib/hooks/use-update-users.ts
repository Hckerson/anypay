import { useMutation } from "@tanstack/react-query";
import { updateUsers } from "@/lib/actions/update-users";
import type { UserPatch } from "@/lib/users/mutations";

export const useUpdateUsers = () =>
    useMutation({
        mutationFn: async ({ ids, patch }: { ids: string[]; patch: UserPatch }) => {
            const result = await updateUsers(ids, patch);
            if (!result.ok) throw new Error(result.message);
            return result.data;
        },
    });
