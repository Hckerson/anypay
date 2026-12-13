import { useMutation } from "@tanstack/react-query";
import { createUser } from "@/lib/actions/create-user";
import type { CreateUserDto } from "@/lib/contract/schemas";
import { ActionError } from "@/lib/utils/action-error";

export const useCreateUser = () =>
    useMutation({
        mutationFn: async (input: CreateUserDto) => {
            const result = await createUser(input);
            if (!result.ok) throw new ActionError(result.status, result.message);
            return result.data;
        },
    });
