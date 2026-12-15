import { describe, expect, it } from "vitest";
import type { StatusResponseDto } from "@/lib/contract/schemas";
import { paymentGroups } from "@/lib/pay/progress";

const PAYER = "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM";
const NOW = Date.parse("2026-12-15T12:00:00Z");

const status = (payments: StatusResponseDto["payments"]): StatusResponseDto => ({
    status: "PARTIAL",
    usdcTargetMinor: "20000000",
    usdcReceivedMinor: "12000000",
    remainingMinor: "8000000",
    payments,
});

const confirmed = { id: "p1", status: "CONFIRMED", signature: "sig", submittedAt: "2026-12-15T11:00:00Z", payer: PAYER, usdcDeltaMinor: "12000000" } as const;

describe("paymentGroups", () => {
    it("builds a confirmed row's amount and payer from the live status", () => {
        const [group] = paymentGroups(status([confirmed]), NOW);
        expect(group.net).toContain("12");
        expect(JSON.stringify(group.items)).toContain("9WzD");
    });

    it("leaves a pending payment without an amount", () => {
        const pending = { ...confirmed, id: "p2", status: "PENDING", usdcDeltaMinor: null } as const;
        const [group] = paymentGroups(status([pending]), NOW);
        expect(group.net).toBeNull();
    });

    it("lets an explicit detail win over the status", () => {
        const [group] = paymentGroups(status([confirmed]), NOW, [{ id: "p1", usdcMinor: "12000000", account: "SOL · 9WzD…AWWM" }]);
        expect(JSON.stringify(group.items)).toContain("SOL · 9WzD…AWWM");
    });
});
