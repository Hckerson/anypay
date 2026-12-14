import { describe, expect, it } from "vitest";
import { largestRemainder, splitRemaining } from "@/lib/pay/split";

describe("largestRemainder", () => {
    it("always adds up to the total", () => {
        expect(largestRemainder(100, [1, 1, 1])).toEqual([34, 33, 33]);
    });

    it("computes what is left in whole units", () => {
        expect(splitRemaining(100, [33.33, 33.33, 33.34], 2)).toBe(0);
    });
});
