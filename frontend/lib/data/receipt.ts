import type { InvoiceResponseDto, ReceiptPaymentDto, ReceiptResponseDto } from "@/lib/contract/schemas";
import { CHECKOUT_SAMPLE_ID, CHECKOUT_SAMPLE_INVOICE } from "@/lib/data/checkout";

export const RECEIPT_SAMPLE_ID = "9b7e2d4c-1a3f-4e8b-b6c2-5d0f8e1a7c39";

export const RECEIPT_SAMPLE_INVOICE: InvoiceResponseDto = {
    ...CHECKOUT_SAMPLE_INVOICE,
    id: RECEIPT_SAMPLE_ID,
    reference: "INV-2051",
    status: "PAID",
    usdcReceivedMinor: "18310000",
    checkoutPath: `/pay/${RECEIPT_SAMPLE_ID}`,
    receiptPath: `/receipt/${RECEIPT_SAMPLE_ID}`,
    paidAt: "2026-12-13T14:41:20Z",
};

const SOL_PAYMENT: ReceiptPaymentDto = {
    mint: "So11111111111111111111111111111111111111112",
    symbol: "SOL",
    decimals: 9,
    inBaseUnits: "61000000",
    usdcDeltaMinor: "11420000",
    signature: "3vZk8QhT1mWcR7pLx2NfB9sJ4dY6gK5aE1uH3oP8nM2qV7tC9wX4zA6bD8eF1gH2",
    status: "CONFIRMED",
};

export const RECEIPT_SAMPLE: ReceiptResponseDto = {
    id: RECEIPT_SAMPLE_ID,
    status: "PAID",
    network: "DEVNET",
    fiatCurrency: "NGN",
    fiatMinor: "2500000",
    fxRateScale: 6,
    fxRateScaled: "1367600000",
    usdcTargetMinor: "18280000",
    usdcReceivedMinor: "18310000",
    overpayMinor: "30000",
    verifiedAt: "2026-12-13T14:41:24Z",
    payments: [
        SOL_PAYMENT,
        {
            mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
            symbol: "BONK",
            decimals: 5,
            inBaseUnits: "31200000000",
            usdcDeltaMinor: "6890000",
            signature: "4Hq2Lm8Nr6vX9zB1cD3fG5hJ7kM9pR2sU4wY6aC8eF0gT3yK5nP7qW9xZ1bV3cD5",
            status: "CONFIRMED",
        },
    ],
};

export const CHECKOUT_SAMPLE_RECEIPT: ReceiptResponseDto = {
    ...RECEIPT_SAMPLE,
    id: CHECKOUT_SAMPLE_ID,
    status: "PARTIAL",
    usdcReceivedMinor: CHECKOUT_SAMPLE_INVOICE.usdcReceivedMinor,
    overpayMinor: null,
    verifiedAt: null,
    payments: [{ ...SOL_PAYMENT, usdcDeltaMinor: "12000000" }],
};

export const RECEIPT_SAMPLES: Record<string, ReceiptResponseDto> = {
    [RECEIPT_SAMPLE_ID]: RECEIPT_SAMPLE,
    [CHECKOUT_SAMPLE_ID]: CHECKOUT_SAMPLE_RECEIPT,
};
