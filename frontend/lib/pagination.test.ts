import { describe, expect, it } from "vitest";
import { buildSlots, clampPage } from "@/lib/pagination";

describe("buildSlots (hyperblur ellipsis folding)", () => {
    it("shows every page when there is room", () => {
        expect(buildSlots(5, 3, 1, 1)).toEqual([1, 2, 3, 4, 5]);
    });

    it("folds the far side into one gap", () => {
        expect(buildSlots(8, 1, 1, 1)).toEqual([1, 2, "gap-end", 8]);
    });

    it("folds both sides around the current page", () => {
        expect(buildSlots(12, 6, 1, 1)).toEqual([1, "gap-start", 5, 6, 7, "gap-end", 12]);
    });

    it("fills a gap of one page with the page instead of an ellipsis", () => {
        expect(buildSlots(8, 4, 1, 1)).toEqual([1, 2, 3, 4, 5, "gap-end", 8]);
    });
});

describe("clampPage", () => {
    it("keeps the page inside the range", () => {
        expect(clampPage(0, 1, 8)).toBe(1);
        expect(clampPage(9, 1, 8)).toBe(8);
    });
});
