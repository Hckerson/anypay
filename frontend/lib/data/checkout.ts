import type { InvoiceResponseDto, PlanResponseDto, ShareLinksResponseDto, StatusResponseDto, TokenSafetyResponseDto } from "@/lib/contract/schemas";
import { BILL_SAMPLE_OWNER, BILL_SAMPLE_INVOICE } from "@/lib/data/bill-checkout";
import type { BatchState } from "@/lib/pay/batch";
import type { PayStage } from "@/lib/pay/flow";
import type { HandoffSession, PaymentDetail } from "@/lib/types";

export const CHECKOUT_SAMPLE_ID = "4f2c9a1e-7b3d-4c8a-9e21-6d5f0b8a3c17";

export const CHECKOUT_SAMPLE_NOW = Date.parse("2026-12-13T15:00:00Z");

export const CHECKOUT_SAMPLE_STATUS: StatusResponseDto = {
    status: "PARTIAL",
    usdcTargetMinor: "18280000",
    usdcReceivedMinor: "12000000",
    remainingMinor: "6280000",
    payments: [
        { id: "pay-1", status: "CONFIRMED", signature: "5h3Kq9xVwB7mRzL2pN8tYcJ4dF6gH1sA9eU3oI5kM7nQ", submittedAt: "2026-12-13T14:12:00Z", payer: BILL_SAMPLE_OWNER, usdcDeltaMinor: "12000000" },
        { id: "pay-2", status: "PENDING", signature: "2Lm8Nq4rT6vX9zB1cD3fG5hJ7kM9pR2sU4wY6aC8eF0", submittedAt: "2026-12-13T14:58:00Z", payer: BILL_SAMPLE_OWNER, usdcDeltaMinor: null },
        { id: "pay-3", status: "FAILED", signature: null, submittedAt: "2026-12-12T18:40:00Z", payer: BILL_SAMPLE_OWNER, usdcDeltaMinor: null },
    ],
};

export const CHECKOUT_SAMPLE_PAYMENT_DETAILS: Record<string, PaymentDetail[]> = {
    [CHECKOUT_SAMPLE_ID]: [
        { id: "pay-1", usdcMinor: "12000000", account: "SOL · 9WzD…AWWM" },
        { id: "pay-2", usdcMinor: "6280000", account: "BONK · 9WzD…AWWM" },
        { id: "pay-3", usdcMinor: "6280000", account: "USDC · 9WzD…AWWM" },
    ],
};

export const CHECKOUT_SAMPLE_SAFETY: TokenSafetyResponseDto = {
    level: "CAUTION",
    mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
    symbol: "BONK",
    name: "Bonk",
    logoUrl: null,
    rulesVersion: 3,
    source: "GeckoTerminal",
    reasons: [
        { code: "LOW_LIQUIDITY", text: "Thin market, may cost more.", measured: "$41,200 liquidity" },
        { code: "VOLATILE", text: "Large move in the last 24 hours.", measured: "-18.4% in 24 h" },
    ],
};

export const CHECKOUT_SAMPLE_PLAN: PlanResponseDto = {
    owner: "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM",
    payable: true,
    sponsored: false,
    shortUsdcMinor: "0",
    targetUsdcMinor: "18280000",
    plannedAt: "2026-12-13T14:59:00Z",
    source: "jupiter",
    dropped: [],
    skipped: [],
    legs: [
        { mint: "So11111111111111111111111111111111111111112", symbol: "SOL", decimals: 9, inBaseUnits: "61000000", outUsdcMinor: "11400000", reimbursementUsdcMinor: null, ok: true, failure: null, failureText: null },
        { mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", symbol: "BONK", decimals: 5, inBaseUnits: "31200000000", outUsdcMinor: "6880000", reimbursementUsdcMinor: null, ok: true, failure: null, failureText: null },
    ],
};

export const CHECKOUT_SAMPLE_STAGE: PayStage = "paying";

export const CHECKOUT_SAMPLE_BATCH: BatchState = {
    phase: "submitting",
    next: "none",
    error: null,
    legs: [
        { quoteId: "quote-1", status: "landed", paymentId: "pay-1", error: null },
        { quoteId: "quote-2", status: "submitting", paymentId: null, error: null },
    ],
};

export const CHECKOUT_SAMPLE_LINKS: ShareLinksResponseDto = {
    checkoutPath: `/pay/${CHECKOUT_SAMPLE_ID}`,
    actionUrl: `https://api.anypay.dev/api/actions/pay/${CHECKOUT_SAMPLE_ID}`,
    blinkUrl: `https://dial.to/?action=solana-action:https://api.anypay.dev/api/actions/pay/${CHECKOUT_SAMPLE_ID}`,
    solanaPayUrl: `solana:https://api.anypay.dev/api/actions/pay/${CHECKOUT_SAMPLE_ID}`,
};

export const CHECKOUT_SAMPLE_SESSION: HandoffSession = {
    title: "₦25,000.00 to Mama Put Kitchen",
    detail: "Devnet · vendor receives $18.28",
};

export const CHECKOUT_SAMPLE_INVOICE: InvoiceResponseDto = {
    ...BILL_SAMPLE_INVOICE,
    id: CHECKOUT_SAMPLE_ID,
    status: CHECKOUT_SAMPLE_STATUS.status,
    usdcReceivedMinor: CHECKOUT_SAMPLE_STATUS.usdcReceivedMinor,
    checkoutPath: `/pay/${CHECKOUT_SAMPLE_ID}`,
    receiptPath: `/receipt/${CHECKOUT_SAMPLE_ID}`,
    createdAt: "2026-12-12T18:30:00Z",
    paidAt: null,
    fxRateScaled: "1367600000",
};
