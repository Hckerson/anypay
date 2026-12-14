import "server-only";
import { API_BASE_URL } from "@/lib/constants";
import { routes } from "@/lib/contract/routes";
import { apiEnvelopeDtoSchema, healthResponseDtoSchema, type HealthResponseDto } from "@/lib/contract/schemas";

const envelope = apiEnvelopeDtoSchema.extend({ data: healthResponseDtoSchema });

export const getHealth = async (): Promise<HealthResponseDto | null> => {
    try {
        const response = await fetch(`${API_BASE_URL}${routes.healthCheck()}`, { cache: "no-store" });
        if (!response.ok) return null;
        const body = envelope.safeParse(await response.json());
        return body.success ? body.data.data : null;
    } catch {
        return null;
    }
};
