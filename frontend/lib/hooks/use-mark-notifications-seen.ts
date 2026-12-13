import { useMutation, useQueryClient } from "@tanstack/react-query";
import { markNotificationsSeen } from "@/lib/actions/mark-notifications-seen";
import { NOTIFICATIONS_KEY } from "@/lib/dashboard/constants";
import { ActionError } from "@/lib/utils/action-error";

export const useMarkNotificationsSeen = () => {
    const client = useQueryClient();
    return useMutation({
        mutationFn: async () => {
            const result = await markNotificationsSeen();
            if (!result.ok) throw new ActionError(result.status, result.message);
            return result.data;
        },
        onSuccess: (feed) => client.setQueryData(NOTIFICATIONS_KEY, feed),
    });
};
