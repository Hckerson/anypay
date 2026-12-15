import { useQuery } from "@tanstack/react-query";
import { local } from "@/lib/api-client";
import { apiRoutes } from "@/lib/api-routes";
import type { NotificationFeedResponseDto } from "@/lib/contract/schemas";
import { NOTIFICATIONS_KEY, NOTIFICATIONS_POLL_MS } from "@/lib/dashboard/constants";
import type { ApiResponse } from "@/lib/types/api";

export const useNotifications = (enabled = true) =>
    useQuery({
        enabled,
        queryKey: NOTIFICATIONS_KEY,
        queryFn: async () =>
            (await local.get<ApiResponse<NotificationFeedResponseDto>>(apiRoutes.notifications())).data,
        refetchInterval: NOTIFICATIONS_POLL_MS,
    });
