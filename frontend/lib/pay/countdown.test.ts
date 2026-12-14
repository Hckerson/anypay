import { describe, expect, it } from "vitest";
import { clockOf, deadlineMs, retryDeadline, secondsLeft } from "./countdown";

const now = Date.parse("2026-12-10T12:00:00Z");

describe("countdown", () => {
    it("counts whole seconds up to a quote's expiresAt", () => {
        expect(secondsLeft("2026-12-10T12:00:30Z", now)).toBe(30);
        expect(secondsLeft("2026-12-10T12:00:00.400Z", now)).toBe(1);
    });

    it("stops at zero once the deadline has passed", () => {
        expect(secondsLeft("2026-12-10T11:59:00Z", now)).toBe(0);
    });

    it("turns a 429 retryAfter into a deadline", () => {
        expect(secondsLeft(retryDeadline(15, now), now)).toBe(15);
        expect(retryDeadline(null, now)).toBeNull();
    });

    it("shows seconds as m:ss", () => {
        expect(clockOf(60)).toBe("1:00");
        expect(clockOf(9)).toBe("0:09");
        expect(clockOf(0)).toBe("0:00");
    });

    it("has no countdown without a valid deadline", () => {
        expect(secondsLeft(null, now)).toBeNull();
        expect(deadlineMs("not a date")).toBeNull();
    });
});
