import "server-only";
import { cache } from "react";
import { routes } from "@/lib/contract/routes";
import type { ReceiptResponseDto } from "@/lib/contract/schemas";
import { RECEIPT_SAMPLES } from "@/lib/data/receipt";
import { findPublicInvoice } from "@/lib/pay/server";
import { found, readPublic } from "@/lib/public-read";
import type { PublicRead } from "@/lib/types/api";
import { samplesOn } from "@/lib/utils/samples";

export const findReceipt = cache(
    async (id: string): Promise<PublicRead<ReceiptResponseDto>> => {
        const sample = samplesOn() ? RECEIPT_SAMPLES[id] : undefined;
        return sample
            ? found(sample)
            : readPublic<ReceiptResponseDto>(routes.receiptsFindOne(id));
    },
);

export const findReceiptInvoice = cache(findPublicInvoice);
