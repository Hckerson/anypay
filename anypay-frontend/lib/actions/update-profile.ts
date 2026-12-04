"use server";
import { backendFetch } from "@/lib/api-server";
import { INVALID_REQUEST } from "@/lib/constants";
import { routes } from "@/lib/contract/routes";
import {
    userResponseDtoSchema,
    type UserResponseDto,
} from "@/lib/contract/schemas";
import { SIGNED_OUT_MESSAGE } from "@/lib/dashboard/constants";
import type { ActionResult } from "@/lib/types/api";
import { toActionResult } from "@/lib/utils/action-result";
import { getSession } from "@/lib/utils/session";
import { profileSchema, type ProfileInput } from "@/lib/validations/profile";

export const updateProfile = async (
    input: ProfileInput,
): Promise<ActionResult<UserResponseDto>> => {
    const session = await getSession();
    if (!session)
        return { ok: false, status: 401, message: SIGNED_OUT_MESSAGE };

    const parsed = profileSchema.safeParse(input);
    if (!parsed.success) {
        return { ok: false, status: 400, message: INVALID_REQUEST };
    }

    const upstream = await backendFetch(routes.usersUpdate(session.sub), {
        method: "PATCH",
        body: JSON.stringify(parsed.data),
    });
    return toActionResult(upstream, userResponseDtoSchema);
};
