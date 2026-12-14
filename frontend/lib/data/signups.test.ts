import { describe, expect, it } from "vitest";
import { sampleSignupSeries, sampleSignupTotal, splitBySource } from "@/lib/data/signups";

describe("sign-up sample data", () => {
    it("splits a total into three whole sources that add back up", () => {
        for (const total of [0, 1, 7, 1284]) {
            const parts = splitBySource("2026-12-13", total);
            expect(parts).toHaveLength(3);
            expect(parts.reduce((sum, part) => sum + part, 0)).toBe(total);
        }
    });

    it("gives series lengths 7, 12 and 5 that agree with the totals", () => {
        const now = new Date("2026-12-13T10:00:00Z");
        const day = sampleSignupSeries("day", now);
        expect(day.points).toHaveLength(7);
        expect(sampleSignupSeries("month", now).points).toHaveLength(12);
        expect(sampleSignupSeries("year", now).points).toHaveLength(5);
        expect(sampleSignupTotal("day", now).total).toBe(day.points[6].value);
        expect(sampleSignupTotal("day", now, "2026-12-12").total).toBe(day.points[5].value);
    });
});
