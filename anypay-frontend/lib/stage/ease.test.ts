import { describe, expect, it } from "vitest";
import {
    anticipate,
    rebound,
    settle,
    smoothDamp,
    smoother,
} from "@/lib/stage/ease";

const samples = Array.from({ length: 101 }, (_, index) => index / 100);

describe("ease", () => {
    it("rebound lands on its end and never passes it, so a path ease never leaves the path", () => {
        const ease = rebound(6, 1.2);
        const samples = Array.from({ length: 501 }, (_, step) =>
            ease(step / 500),
        );
        expect(Math.max(...samples)).toBeLessThanOrEqual(1);
        expect(ease(1)).toBeCloseTo(1, 9);
    });

    it("smoother starts at 0 and ends at 1 with zero slope at both ends", () => {
        expect(smoother(0)).toBe(0);
        expect(smoother(1)).toBe(1);
        expect(smoother(0.001)).toBeLessThan(0.000001);
    });

    it("settle starts at 0, ends exactly at 1 and overshoots without bouncing past 30 percent", () => {
        const ease = settle(5, 1.2);
        expect(ease(0)).toBe(0);
        expect(ease(1)).toBeCloseTo(1, 10);
        const peak = Math.max(...samples.map(ease));
        expect(peak).toBeGreaterThan(1);
        expect(peak).toBeLessThan(1.3);
    });

    it("anticipate pulls back before it goes, and still arrives", () => {
        const ease = anticipate(1.7);
        expect(Math.min(...samples.map(ease))).toBeLessThan(0);
        expect(ease(1)).toBeCloseTo(1, 10);
    });

    it("rebound never passes through the surface it lands on, and still comes to rest", () => {
        const ease = rebound(5, 2.2);
        expect(ease(0)).toBe(0);
        expect(ease(1)).toBeCloseTo(1, 10);
        expect(Math.max(...samples.map(ease))).toBeLessThanOrEqual(1);
        const first = samples.find((t) => ease(t) > 0.99) ?? 1;
        expect(samples.some((t) => t > first + 0.05 && ease(t) < 0.97)).toBe(
            true,
        );
    });

    it("smoothDamp reaches its target without passing it, at any frame rate", () => {
        const run = (frames: number) => {
            let state = { value: 0, velocity: 0 };
            for (let frame = 0; frame < frames; frame += 1) {
                state = smoothDamp(
                    state.value,
                    1,
                    state.velocity,
                    0.25,
                    2 / frames,
                );
                expect(state.value).toBeLessThanOrEqual(1);
            }
            return state.value;
        };
        expect(run(60)).toBeCloseTo(1, 2);
        expect(Math.abs(run(60) - run(240))).toBeLessThan(0.01);
    });
});
