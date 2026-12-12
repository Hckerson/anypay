import type {
    CreateQuoteBatchDto,
    PlanResponseDto,
    QuoteResponseDto,
    StatusResponseDto,
    TokenOptionDto,
} from "@/lib/contract/schemas";
import { BATCH_PHASE, type BatchState } from "@/lib/pay/batch";
import {
    INVOICE_STATUS,
    PAYMENT_STATUS,
    PLAN_CHOICE,
} from "@/lib/pay/constants";
import { deadlineMs } from "@/lib/pay/countdown";

export const PAY_STAGE = {
    connect: "connect",
    pick: "pick",
    planning: "planning",
    notPayable: "notPayable",
    quoting: "quoting",
    quoteFailed: "quoteFailed",
    ready: "ready",
    expired: "expired",
    paying: "paying",
    confirming: "confirming",
    partial: "partial",
    failed: "failed",
    paid: "paid",
} as const;

export type PayStage = (typeof PAY_STAGE)[keyof typeof PAY_STAGE];

export type PayMode = "none" | "single" | "plan";

export const TIMED_STAGES: ReadonlySet<PayStage> = new Set([
    PAY_STAGE.ready,
    PAY_STAGE.expired,
]);

export const ACTION_STAGES: ReadonlySet<PayStage> = new Set([
    PAY_STAGE.ready,
    PAY_STAGE.expired,
    PAY_STAGE.paying,
    PAY_STAGE.partial,
]);

export const modeOf = (selection: string | null): PayMode =>
    selection === null ? "none" : selection === PLAN_CHOICE ? "plan" : "single";

export const sponsoredFor = (
    options: TokenOptionDto[],
    sponsorOff: boolean,
): boolean => !sponsorOff && options.some((option) => option.feeCovered);

export const needsRiskyConfirm = (option: TokenOptionDto | null): boolean =>
    option?.safety === "RISKY";

export const nothingCovers =(options: TokenOptionDto[]): boolean =>
    options.length > 0 && !options.some((option) => option.covers);

export const batchRequestOf = (plan: PlanResponseDto): CreateQuoteBatchDto => ({
    owner: plan.owner,
    sponsored: plan.sponsored,
    legs: plan.legs.map(({ mint, outUsdcMinor }) => ({ mint, outUsdcMinor })),
});

export const earliestExpiry = (quotes: QuoteResponseDto[]): number | null =>
    quotes.reduce<number | null>((earliest, quote) => {
        const at = deadlineMs(quote.expiresAt);
        if (at === null) return earliest;
        return earliest === null ? at : Math.min(earliest, at);
    }, null);

export const reimbursementOf = (quotes: QuoteResponseDto[]): string | null => {
    const parts = quotes
        .map((quote) => quote.reimbursementUsdcMinor)
        .filter((part): part is string => part !== null);
    return parts.length
        ? parts.reduce((sum, part) => sum + BigInt(part), BigInt(0)).toString()
        : null;
};

export const rentOf = (quotes: QuoteResponseDto[]): string | null => {
    const total = quotes.reduce(
        (sum, quote) => sum + BigInt(quote.rentLamports ?? "0"),
        BigInt(0),
    );
    return total > BigInt(0) ? total.toString() : null;
};

export type StageInput = {
    owner: string | null;
    mode: PayMode;
    plan: { pending: boolean; data: PlanResponseDto | undefined };
    quotes: { pending: boolean; failed: boolean; data: QuoteResponseDto[] | undefined };
    expired: boolean;
    batch: BatchState;
    status: StatusResponseDto | undefined;
};

export const stageOf = ({
    owner,
    mode,
    plan,
    quotes,
    expired,
    batch,
    status,
}: StageInput): PayStage => {
    if (status?.status === INVOICE_STATUS.PAID) return PAY_STAGE.paid;
    if (!owner) return PAY_STAGE.connect;
    if (batch.phase === BATCH_PHASE.signing || batch.phase === BATCH_PHASE.submitting) {
        return PAY_STAGE.paying;
    }
    if (batch.phase === BATCH_PHASE.failed) return PAY_STAGE.failed;
    if (batch.phase === BATCH_PHASE.done) {
        return status?.status === INVOICE_STATUS.PARTIAL &&
            !status.payments.some(
                (payment) => payment.status === PAYMENT_STATUS.PENDING,
            )
            ? PAY_STAGE.partial
            : PAY_STAGE.confirming;
    }
    if (mode === "none") return PAY_STAGE.pick;
    if (mode === "plan") {
        if (plan.pending) return PAY_STAGE.planning;
        if (!plan.data?.payable) return PAY_STAGE.notPayable;
    }
    if (quotes.failed) return PAY_STAGE.quoteFailed;
    if (quotes.pending || !quotes.data) return PAY_STAGE.quoting;
    return expired ? PAY_STAGE.expired : PAY_STAGE.ready;
};
