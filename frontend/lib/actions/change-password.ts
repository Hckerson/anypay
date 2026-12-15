"use server";
import { backendFetch } from "@/lib/api-server";
import { saveSession } from "@/lib/auth/session-cookie";
import { INVALID_REQUEST } from "@/lib/constants";
import { routes } from "@/lib/contract/routes";
import {
    authResponseDtoSchema,
    type AuthResponseUserDto,
} from "@/lib/contract/schemas";
import { SIGNED_OUT_MESSAGE } from "@/lib/dashboard/constants";
import { PASSWORD_UNAVAILABLE } from "@/lib/settings/constants";
import type { ActionResult } from "@/lib/types/api";
import { toActionResult } from "@/lib/utils/action-result";
import { getSession } from "@/lib/utils/session";
import {
    changePasswordSchema,
    type ChangePasswordInput,
} from "@/lib/validations/password";

export const changePassword = async (
    input: ChangePasswordInput,
): Promise<ActionResult<AuthResponseUserDto>> => {
    if (!(await getSession())) {
        return { ok: false, status: 401, message: SIGNED_OUT_MESSAGE };
    }

    const parsed = changePasswordSchema.safeParse(input);
    if (!parsed.success) {
        return { ok: false, status: 400, message: INVALID_REQUEST };
    }

    const upstream = await backendFetch(routes.passwordChange(), {
        method: "POST",
        body: JSON.stringify(parsed.data),
    });
    const result = await toActionResult(upstream, authResponseDtoSchema);
    if (!result.ok) {
        return result.status === 404
            ? { ...result, message: PASSWORD_UNAVAILABLE }
            : result;
    }

    await saveSession(result.data.accessToken);
    return { ok: true, data: result.data.user };
};
