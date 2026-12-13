"use server";
import { revalidatePath } from "next/cache";
import { backendFetch } from "@/lib/api-server";
import { INVALID_REQUEST } from "@/lib/constants";
import { routes } from "@/lib/contract/routes";
import {
    createUserDtoSchema,
    userResponseDtoSchema,
    type CreateUserDto,
    type UserResponseDto,
} from "@/lib/contract/schemas";
import { USERS_ROUTE } from "@/lib/dashboard/constants";
import type { ActionResult } from "@/lib/types/api";
import { toActionResult } from "@/lib/utils/action-result";

export const createUser = async (
    input: CreateUserDto,
): Promise<ActionResult<UserResponseDto>> => {
    const parsed = createUserDtoSchema.safeParse(input);
    if (!parsed.success) {
        return { ok: false, status: 400, message: INVALID_REQUEST };
    }

    const upstream = await backendFetch(routes.usersCreate(), {
        method: "POST",
        body: JSON.stringify(parsed.data),
    });
    const result = await toActionResult(upstream, userResponseDtoSchema);
    if (result.ok) revalidatePath(USERS_ROUTE);
    return result;
};
