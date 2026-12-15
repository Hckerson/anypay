import { useMutation } from "@tanstack/react-query";
import { removeUsers } from "@/lib/actions/remove-users";

export const useRemoveUsers = () =>
    useMutation({
        mutationFn: async (ids: string[]) => {
            const result = await removeUsers(ids);
            if (!result.ok) throw new Error(result.message, { cause: result.status });
            return result.data;
        },
    });
