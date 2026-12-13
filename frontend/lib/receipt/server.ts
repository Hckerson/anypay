import "server-only";
import { cache } from "react";
import { API_BASE_URL } from "@/lib/constants";
import { routes } from "@/lib/contract/routes";
import type { ReceiptResponseDto } from "@/lib/contract/schemas";
import { RECEIPT_SAMPLES } from "@/lib/data/receipt";
import { findPublicInvoice } from "@/lib/pay/server";
import type { ApiResponse } from "@/lib/types/api";
import { samplesOn } from "@/lib/utils/samples";

const MISSING_STATUSES: ReadonlySet<number> = new Set([400, 404, 422]);

export const findReceipt = cache(
    async (id: string): Promise<ReceiptResponseDto | null> => {
        const sample = samplesOn() ? RECEIPT_SAMPLES[id] : undefined;
        if (sample) return sample;
        const response = await fetch(
            `${API_BASE_URL}${routes.receiptsFindOne(id)}`,
            { cache: "no-store" },
        );
        if (MISSING_STATUSES.has(response.status)) return null;
        if (!response.ok)
            throw new Error(`Receipt read failed: ${response.status}`);
        const body = (await response.json()) as ApiResponse<ReceiptResponseDto>;
        return body.data;
    },
);

export const findReceiptInvoice = cache(findPublicInvoice);
