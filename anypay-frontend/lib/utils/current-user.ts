import "server-only";
import { backendFetch } from "@/lib/api-server";
import { routes } from "@/lib/contract/routes";
import { userResponseDtoSchema } from "@/lib/contract/schemas";
import { toActionResult } from "@/lib/utils/action-result";

export const getCurrentUser = async () =>
    toActionResult(
        await backendFetch(routes.usersGetMe()),
        userResponseDtoSchema,
    );
