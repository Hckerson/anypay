import { describe, expect, it } from "vitest";
import type { StatusResponseDto } from "@/lib/contract/schemas";
import { dayLabel, paymentGroups } from "@/lib/pay/progress";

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

    it("states each payment's time in UTC, the same on the server and in any browser", () => {
        const [group] = paymentGroups(status([confirmed]), NOW);
        expect(JSON.stringify(group.items)).toContain("11:00 AM UTC");
    });

    it("groups by UTC day, whatever the machine's time zone", () => {
        expect(dayLabel("2026-12-14T23:30:00Z", NOW)).toBe("Yesterday");
        expect(dayLabel("2026-12-15T00:30:00Z", NOW)).toBe("Today");
        expect(dayLabel("2026-12-13T23:30:00Z", NOW)).toBe("Dec 13");
    });
});
