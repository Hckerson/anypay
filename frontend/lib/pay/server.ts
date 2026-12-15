import "server-only";
import { cache } from "react";
import { API_BASE_URL } from "@/lib/constants";
import { routes } from "@/lib/contract/routes";
import type { InvoiceResponseDto, ShareLinksResponseDto, StatusResponseDto } from "@/lib/contract/schemas";
import {
    CHECKOUT_SAMPLE_ID,
    CHECKOUT_SAMPLE_INVOICE,
    CHECKOUT_SAMPLE_LINKS,
    CHECKOUT_SAMPLE_NOW,
    CHECKOUT_SAMPLE_PAYMENT_DETAILS,
    CHECKOUT_SAMPLE_STATUS,
} from "@/lib/data/checkout";
import { RECEIPT_SAMPLE_ID, RECEIPT_SAMPLE_INVOICE } from "@/lib/data/receipt";
import type { PaymentDetail } from "@/lib/types";
import { found, readPublic } from "@/lib/public-read";
import type { ApiResponse, PublicRead } from "@/lib/types/api";
import { samplesOn } from "@/lib/utils/samples";

const isSample = (id: string) => samplesOn() && id === CHECKOUT_SAMPLE_ID;

const SAMPLE_INVOICES: Record<string, InvoiceResponseDto> = {
    [CHECKOUT_SAMPLE_ID]: CHECKOUT_SAMPLE_INVOICE,
    [RECEIPT_SAMPLE_ID]: RECEIPT_SAMPLE_INVOICE,
};

const readData = async <T>(path: string): Promise<T> => {
    const response = await fetch(`${API_BASE_URL}${path}`, { cache: "no-store" });
    if (!response.ok) throw new Error(`Read failed: ${response.status}`);
    return ((await response.json()) as ApiResponse<T>).data;
};

const readOrNull = async <T>(path: string): Promise<T | null> => {
    try {
        return await readData<T>(path);
    } catch {
        return null;
    }
};

export const findPublicInvoice = cache(async (id: string): Promise<PublicRead<InvoiceResponseDto>> => {
    const sample = samplesOn() ? SAMPLE_INVOICES[id] : undefined;
    return sample ? found(sample) : readPublic<InvoiceResponseDto>(routes.invoicesFindPublic(id));
});

export const loadPaymentStatus = async (id: string): Promise<StatusResponseDto | null> =>
    isSample(id) ? CHECKOUT_SAMPLE_STATUS : readOrNull<StatusResponseDto>(routes.checkoutStatus(id));

export const loadShareLinks = async (id: string): Promise<ShareLinksResponseDto | null> =>
    isSample(id) ? CHECKOUT_SAMPLE_LINKS : readOrNull<ShareLinksResponseDto>(routes.shareLinks(id));

export const loadPaymentDetails = async (invoiceId: string): Promise<PaymentDetail[]> =>
    samplesOn() ? (CHECKOUT_SAMPLE_PAYMENT_DETAILS[invoiceId] ?? []) : [];

export const checkoutNow = (id: string): number => (isSample(id) ? CHECKOUT_SAMPLE_NOW : Date.now());
