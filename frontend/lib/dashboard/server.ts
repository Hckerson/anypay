import "server-only";
import { backendFetch } from "@/lib/api-server";
import { routes } from "@/lib/contract/routes";
import { userCountResponseDtoSchema } from "@/lib/contract/schemas";
import { toActionResult } from "@/lib/utils/action-result";

export const getUserCount = async (): Promise<number | undefined> => {
    try {
        const result = await toActionResult(await backendFetch(routes.usersCount()), userCountResponseDtoSchema);
        return result.ok ? result.data.total : undefined;
    } catch {
        return undefined;
    }
};
