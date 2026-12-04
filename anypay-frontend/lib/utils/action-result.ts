import { z } from "zod";
import { readJson } from "@/lib/api-server";
import { REQUEST_FAILED } from "@/lib/constants";
import { apiEnvelopeDtoSchema } from "@/lib/contract/schemas";
import type { ActionResult } from "@/lib/types/api";

const refusalSchema = z.object({
    message: z.union([z.string(), z.array(z.string())]),
});

export const refusalMessage = (body: unknown): string => {
    const refusal = refusalSchema.safeParse(body);
    if (!refusal.success) return REQUEST_FAILED;

    const { message } = refusal.data;
    return Array.isArray(message) ? message.join(", ") : message;
};

export const toActionResult = async <T>(
    upstream: Response,
    data: z.ZodType<T>,
): Promise<ActionResult<T>> => {
    const body = await readJson(upstream);

    if (!upstream.ok) {
        return {
            ok: false,
            status: upstream.status,
            message: refusalMessage(body),
        };
    }

    const parsed = apiEnvelopeDtoSchema.extend({ data }).safeParse(body);
    return parsed.success
        ? { ok: true, data: parsed.data.data as T }
        : { ok: false, status: 502, message: REQUEST_FAILED };
};
