"use server";
import { revalidatePath } from "next/cache";
import { backendFetch } from "@/lib/api-server";
import { INVALID_REQUEST } from "@/lib/constants";
import { routes } from "@/lib/contract/routes";
import { updateUserDtoSchema, userResponseDtoSchema } from "@/lib/contract/schemas";
import { SIGNED_OUT_MESSAGE, USERS_ROUTE, userRoute } from "@/lib/dashboard/constants";
import type { ActionResult } from "@/lib/types/api";
import { CANNOT_CHANGE_SELF, type BulkOutcome, type UserPatch } from "@/lib/users/mutations";
import { toActionResult } from "@/lib/utils/action-result";
import { getSession } from "@/lib/utils/session";

const patchSchema = updateUserDtoSchema.pick({ role: true, status: true });

export const updateUsers = async (ids: string[], patch: UserPatch): Promise<ActionResult<BulkOutcome>> => {
    const session = await getSession();
    if (!session) return { ok: false, status: 401, message: SIGNED_OUT_MESSAGE };
    if (ids.length > 1 && ids.includes(session.sub)) return { ok: false, status: 403, message: CANNOT_CHANGE_SELF };
    const parsed = patchSchema.safeParse(patch);
    if (!parsed.success || ids.length === 0) return { ok: false, status: 400, message: INVALID_REQUEST };

    const results = await Promise.all(
        ids.map(async (id) => {
            const upstream = await backendFetch(routes.usersUpdate(id), { method: "PATCH", body: JSON.stringify(parsed.data) });
            return { id, result: await toActionResult(upstream, userResponseDtoSchema) };
        }),
    );
    const done = results.filter(({ result }) => result.ok).map(({ id }) => id);
    if (done.length > 0) revalidatePath(USERS_ROUTE);
    done.forEach((id) => revalidatePath(userRoute(id)));
    const firstFailure = results.find(({ result }) => !result.ok)?.result;
    if (done.length === 0 && firstFailure && !firstFailure.ok) return firstFailure;
    return { ok: true, data: { done, failed: ids.filter((id) => !done.includes(id)) } };
};
