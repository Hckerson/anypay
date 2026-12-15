import "server-only";
import { API_BASE_URL } from "@/lib/constants";
import { routes } from "@/lib/contract/routes";
import { apiEnvelopeDtoSchema, healthResponseDtoSchema, type HealthResponseDto } from "@/lib/contract/schemas";
import { INVOICE_SAMPLE_SEED } from "@/lib/data/invoice";
import type { InvoiceSeed } from "@/lib/types/invoice-seed";
import { samplesOn } from "@/lib/utils/samples";

const envelope = apiEnvelopeDtoSchema.extend({ data: healthResponseDtoSchema });

const readHealth = async (): Promise<HealthResponseDto | null> => {
    try {
        const response = await fetch(`${API_BASE_URL}${routes.healthCheck()}`, { cache: "no-store" });
        if (!response.ok) return null;
        const body = envelope.safeParse(await response.json());
        return body.success ? body.data.data : null;
    } catch {
        return null;
    }
};

export const loadInvoiceSeed = (): InvoiceSeed | null => (samplesOn() ? INVOICE_SAMPLE_SEED : null);

export const getHealth = async (): Promise<HealthResponseDto | null> => (await readHealth()) ?? loadInvoiceSeed()?.health ?? null;
