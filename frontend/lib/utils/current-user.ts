import "server-only";
import { backendFetch } from "@/lib/api-server";
import { REQUEST_FAILED } from "@/lib/constants";
import { routes } from "@/lib/contract/routes";
import { userResponseDtoSchema, type UserResponseDto } from "@/lib/contract/schemas";
import type { ActionResult } from "@/lib/types/api";
import { toActionResult } from "@/lib/utils/action-result";

const UNREACHABLE = 503;

export const getCurrentUser = async (): Promise<ActionResult<UserResponseDto>> => {
    try {
        return await toActionResult(await backendFetch(routes.usersGetMe()), userResponseDtoSchema);
    } catch {
        return { ok: false, status: UNREACHABLE, message: REQUEST_FAILED };
    }
};
