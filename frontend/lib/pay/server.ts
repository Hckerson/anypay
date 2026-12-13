import "server-only";
import { API_BASE_URL } from "@/lib/constants";
import { routes } from "@/lib/contract/routes";
import type { InvoiceResponseDto } from "@/lib/contract/schemas";
import { CHECKOUT_SAMPLE_PAYMENT_DETAILS } from "@/lib/data/checkout";
import type { PaymentDetail } from "@/lib/types";
import type { ApiResponse } from "@/lib/types/api";

const MISSING_STATUSES: ReadonlySet<number> = new Set([400, 404, 422]);

export const findPublicInvoice = async (
    id: string,
): Promise<InvoiceResponseDto | null> => {
    const response = await fetch(
        `${API_BASE_URL}${routes.invoicesFindPublic(id)}`,
        { cache: "no-store" },
    );
    if (MISSING_STATUSES.has(response.status)) return null;
    if (!response.ok) throw new Error(`Invoice read failed: ${response.status}`);
    const body = (await response.json()) as ApiResponse<InvoiceResponseDto>;
    return body.data;
};

export const loadPaymentDetails = async (invoiceId: string): Promise<PaymentDetail[]> =>
    CHECKOUT_SAMPLE_PAYMENT_DETAILS[invoiceId] ?? [];
