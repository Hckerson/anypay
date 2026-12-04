"use server";
import { z } from "zod";
import { backendFetch } from "@/lib/api-server";
import { apiRoutes } from "@/lib/api-routes";
import { INVALID_REQUEST } from "@/lib/constants";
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
): Promise<ActionResult<unknown>> => {
    if (!(await getSession())) {
        return { ok: false, status: 401, message: SIGNED_OUT_MESSAGE };
    }

    const parsed = changePasswordSchema.safeParse(input);
    if (!parsed.success) {
        return { ok: false, status: 400, message: INVALID_REQUEST };
    }

    const upstream = await backendFetch(apiRoutes.changePassword(), {
        method: "POST",
        body: JSON.stringify(parsed.data),
    });
    const result = await toActionResult(upstream, z.unknown());
    return !result.ok && result.status === 404
        ? { ...result, message: PASSWORD_UNAVAILABLE }
        : result;
};
