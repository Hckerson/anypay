import { useMutation } from "@tanstack/react-query";
import { changePassword } from "@/lib/actions/change-password";
import { ActionError } from "@/lib/utils/action-error";
import type { ChangePasswordInput } from "@/lib/validations/password";

export const useChangePassword = () =>
    useMutation({
        mutationFn: async (input: ChangePasswordInput) => {
            const result = await changePassword(input);
            if (!result.ok)
                throw new ActionError(result.status, result.message);
            return result.data;
        },
    });
