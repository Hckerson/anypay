import { describe, expect, it } from "vitest";
import { chartGeometry, deltaOf, keyIndex, niceStep, percentOf, sampleCurve, scrubIndex, visibleTotal } from "@/lib/stats/chart";

const point = (key: string, values: number[]) => ({ key, label: key, values });

describe("metric card chart", () => {
    it("keeps devl's catmull-rom curve through every point", () => {
        const ys = sampleCurve([0, 10, 0], 5);
        expect(ys[0]).toBe(0);
        expect(ys[2]).toBe(10);
        expect(ys[4]).toBe(0);
        expect(sampleCurve([4], 3)).toEqual([4, 4, 4]);
    });

    it("rounds the grid step", () => {
        expect(niceStep(3.3)).toBe(5);
        expect(niceStep(140)).toBe(200);
        expect(niceStep(22)).toBe(25);
    });

    it("sums only visible series and states change against the base", () => {
        expect(visibleTotal(point("a", [1, 2, 3]), [true, false, true])).toBe(4);
        expect(deltaOf(120, 100)).toBeCloseTo(0.2);
        expect(deltaOf(5, 0)).toBe(0);
        expect(percentOf(-0.1234)).toBe("12.3%");
    });

    it("draws a flat baseline for an all-zero series", () => {
        const geometry = chartGeometry(400, [point("a", [0, 0]), point("b", [0, 0])], [true, true], 2);
        expect(geometry.gridValues[0]).toBe(0);
        expect(geometry.paths).toHaveLength(2);
        expect(geometry.yAt(0)).toBe(146);
    });

    it("maps pointer x and keys to a point", () => {
        expect(scrubIndex(34, 366, 7)).toBe(0);
        expect(scrubIndex(1000, 366, 7)).toBe(6);
        expect(keyIndex("ArrowRight", null, 7)).toBe(0);
        expect(keyIndex("ArrowLeft", null, 7)).toBe(6);
        expect(keyIndex("End", 2, 7)).toBe(6);
        expect(keyIndex("Escape", 2, 7)).toBeNull();
        expect(keyIndex("a", 2, 7)).toBeUndefined();
    });
});
