import { describe, expect, it } from "vitest";
import { faceOffset, rollGlyphs, rollStep } from "@/lib/ui/devl-roll";

describe("devl Roll", () => {
    it("keys digit places from the right", () => {
        expect(rollGlyphs("1,284").map((g) => g.key)).toEqual(["d3", "s0,", "d2", "d1", "d0"]);
        expect(rollGlyphs("9.5%").filter((g) => g.isDigit)).toHaveLength(2);
    });

    it("turns the short way round the wheel", () => {
        expect(rollStep(1, 9)).toBe(2);
        expect(rollStep(8, 1)).toBe(-3);
        expect(rollStep(5, 0)).toBe(5);
    });

    it("places faces within half a turn", () => {
        expect(faceOffset(3, 3)).toBe("0%");
        expect(faceOffset(4, 3)).toBe("100%");
        expect(faceOffset(9, 0)).toBe("-100%");
    });
});
