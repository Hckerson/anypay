"use server";
import { backendFetch } from "@/lib/api-server";
import { routes } from "@/lib/contract/routes";
import {
    notificationFeedResponseDtoSchema,
    type NotificationFeedResponseDto,
} from "@/lib/contract/schemas";
import { SIGNED_OUT_MESSAGE } from "@/lib/dashboard/constants";
import type { ActionResult } from "@/lib/types/api";
import { toActionResult } from "@/lib/utils/action-result";
import { getSession } from "@/lib/utils/session";

export const markNotificationsSeen = async (): Promise<
    ActionResult<NotificationFeedResponseDto>
> => {
    if (!(await getSession()))
        return { ok: false, status: 401, message: SIGNED_OUT_MESSAGE };
    return toActionResult(
        await backendFetch(routes.notificationsMarkSeen(), { method: "POST" }),
        notificationFeedResponseDtoSchema,
    );
};
