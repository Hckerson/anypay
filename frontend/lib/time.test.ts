import { describe, expect, it } from "vitest";
import { relativeTime } from "@/lib/time";

const NOW = Date.parse("2026-12-13T12:00:00Z");

describe("relativeTime", () => {
    it("says now for the last minute", () => {
        expect(relativeTime("2026-12-13T11:59:30Z", NOW)).toBe("now");
    });

    it("picks the largest whole unit", () => {
        expect(relativeTime("2026-12-13T09:00:00Z", NOW)).toBe("3 hours ago");
        expect(relativeTime("2026-12-12T12:00:00Z", NOW)).toBe("yesterday");
    });
});
