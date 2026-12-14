import { describe, expect, it } from "vitest";
import type {
    PlanResponseDto,
    QuoteResponseDto,
    StatusResponseDto,
    TokenOptionDto,
} from "@/lib/contract/schemas";
import { BATCH_PHASE, initialBatchState } from "@/lib/pay/batch";
import { PLAN_CHOICE } from "@/lib/pay/constants";
import {
    PAY_STAGE,
    batchRequestOf,
    earliestExpiry,
    modeOf,
    needsRiskyConfirm,
    nothingCovers,
    reimbursementOf,
    rentOf,
    sponsoredFor,
    stageOf,
    type StageInput,
} from "./flow";

const option = (patch: Partial<TokenOptionDto>) => patch as TokenOptionDto;

const quote = (patch: Partial<QuoteResponseDto>) =>
    ({ reimbursementUsdcMinor: null, expiresAt: "2026-12-10T12:01:00Z", ...patch }) as QuoteResponseDto;

const status = (
    invoice: StatusResponseDto["status"],
    payments: StatusResponseDto["payments"][number]["status"][] = [],
) =>
    ({
        status: invoice,
        payments: payments.map((entry, index) => ({
            id: `p${index}`,
            signature: null,
            status: entry,
            submittedAt: "t",
        })),
    }) as StatusResponseDto;

const base: StageInput = {
    owner: "owner",
    mode: "single",
    plan: { pending: false, data: undefined },
    quotes: { pending: false, failed: false, data: [quote({})] },
    expired: false,
    batch: initialBatchState,
    status: undefined,
};

describe("pay flow helpers", () => {
    it("reads the mode from the picker's selection", () => {
        expect(modeOf(null)).toBe("none");
        expect(modeOf(PLAN_CHOICE)).toBe("plan");
        expect(modeOf("mint")).toBe("single");
    });

    it("sponsors only while some option needs fee cover and cover is on", () => {
        const options = [option({ feeCovered: true }), option({ feeCovered: false })];
        expect(sponsoredFor(options, false)).toBe(true);
        expect(sponsoredFor(options, true)).toBe(false);
        expect(sponsoredFor([option({ feeCovered: false })], false)).toBe(false);
    });

    it("asks to confirm only a risky single token at the pay press", () => {
        expect(needsRiskyConfirm(option({ safety: "RISKY" }))).toBe(true);
        expect(needsRiskyConfirm(option({ safety: "CAUTION" }))).toBe(false);
        expect(needsRiskyConfirm(option({ safety: null }))).toBe(false);
        expect(needsRiskyConfirm(null)).toBe(false);
    });

    it("offers a plan only when no option covers the bill", () => {
        expect(nothingCovers([option({ covers: false })])).toBe(true);
        expect(nothingCovers([option({ covers: true })])).toBe(false);
        expect(nothingCovers([])).toBe(false);
    });

    it("sends each leg as mint and outUsdcMinor only", () => {
        const plan = {
            owner: "o",
            sponsored: true,
            legs: [{ mint: "m", outUsdcMinor: "5", ok: true, symbol: "X" }],
        } as unknown as PlanResponseDto;
        expect(batchRequestOf(plan)).toEqual({
            owner: "o",
            sponsored: true,
            legs: [{ mint: "m", outUsdcMinor: "5" }],
        });
    });

    it("locks to the earliest leg expiry and sums reimbursements", () => {
        const quotes = [
            quote({ expiresAt: "2026-12-10T12:01:00Z", reimbursementUsdcMinor: "370000" }),
            quote({ expiresAt: "2026-12-10T12:00:30Z", reimbursementUsdcMinor: "10" }),
        ];
        expect(earliestExpiry(quotes)).toBe(Date.parse("2026-12-10T12:00:30Z"));
        expect(reimbursementOf(quotes)).toBe("370010");
        expect(reimbursementOf([quote({})])).toBeNull();
    });
});

describe("stageOf", () => {
    it("walks connect → pick → quoting → ready → expired", () => {
        expect(stageOf({ ...base, owner: null })).toBe(PAY_STAGE.connect);
        expect(stageOf({ ...base, mode: "none" })).toBe(PAY_STAGE.pick);
        expect(stageOf({ ...base, quotes: { pending: true, failed: false, data: undefined } })).toBe(
            PAY_STAGE.quoting,
        );
        expect(stageOf(base)).toBe(PAY_STAGE.ready);
        expect(stageOf({ ...base, expired: true })).toBe(PAY_STAGE.expired);
    });

    it("waits for a payable plan before quoting it", () => {
        const plan = { pending: false, data: { payable: false } as PlanResponseDto };
        expect(stageOf({ ...base, mode: "plan", plan: { pending: true, data: undefined } })).toBe(
            PAY_STAGE.planning,
        );
        expect(stageOf({ ...base, mode: "plan", plan })).toBe(PAY_STAGE.notPayable);
    });

    it("reports a failed quote", () => {
        expect(stageOf({ ...base, quotes: { pending: false, failed: true, data: undefined } })).toBe(
            PAY_STAGE.quoteFailed,
        );
    });

    it("never shows paid until the server says PAID", () => {
        const done = { ...initialBatchState, phase: BATCH_PHASE.done };
        expect(stageOf({ ...base, batch: { ...done, phase: BATCH_PHASE.signing } })).toBe(PAY_STAGE.paying);
        expect(stageOf({ ...base, batch: done, status: status("OPEN", ["PENDING"]) })).toBe(
            PAY_STAGE.confirming,
        );
        expect(stageOf({ ...base, batch: done, status: status("PARTIAL", ["SHORT"]) })).toBe(
            PAY_STAGE.partial,
        );
        expect(stageOf({ ...base, batch: done, status: status("PAID", ["CONFIRMED"]) })).toBe(
            PAY_STAGE.paid,
        );
    });

    it("surfaces a failed batch", () => {
        expect(stageOf({ ...base, batch: { ...initialBatchState, phase: BATCH_PHASE.failed } })).toBe(
            PAY_STAGE.failed,
        );
    });
});

describe("rentOf", () => {
    it("sums the rent the buyer pays across legs", () => {
        expect(
            rentOf([
                quote({ rentLamports: "2039280" }),
                quote({ rentLamports: "0" }),
                quote({ rentLamports: null }),
            ]),
        ).toBe("2039280");
    });

    it("is null when no leg charges rent", () => {
        expect(rentOf([quote({ rentLamports: "0" }), quote({})])).toBeNull();
    });
});
