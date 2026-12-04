import { useMutation } from "@tanstack/react-query";
import { updateProfile } from "@/lib/actions/update-profile";
import { ActionError } from "@/lib/utils/action-error";
import type { ProfileInput } from "@/lib/validations/profile";

export const useUpdateProfile = () =>
    useMutation({
        mutationFn: async (input: ProfileInput) => {
            const result = await updateProfile(input);
            if (!result.ok)
                throw new ActionError(result.status, result.message);
            return result.data;
        },
    });
