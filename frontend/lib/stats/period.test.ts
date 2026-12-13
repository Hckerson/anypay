import { describe, expect, it } from "vitest";
import { dateParam, longLabel, parsePeriod, previousKey, seriesKeys, shortLabel, whenPhrase } from "@/lib/stats/period";

describe("stats period", () => {
    it("reads the period from the URL and falls back to day", () => {
        expect(parsePeriod("month")).toBe("month");
        expect(parsePeriod(["year", "day"])).toBe("year");
        expect(parsePeriod("week")).toBe("day");
        expect(parsePeriod(undefined)).toBe("day");
    });

    it("builds UTC series keys like the backend", () => {
        const now = new Date("2026-03-02T23:30:00Z");
        expect(seriesKeys("day", 3, now)).toEqual(["2026-02-28", "2026-03-01", "2026-03-02"]);
        expect(seriesKeys("month", 3, now)).toEqual(["2026-01", "2026-02", "2026-03"]);
        expect(seriesKeys("year", 2, now)).toEqual(["2025", "2026"]);
    });

    it("steps back one period and gives the date param for it", () => {
        expect(previousKey("day", "2026-03-01")).toBe("2026-02-28");
        expect(previousKey("month", "2026-01")).toBe("2025-12");
        expect(previousKey("year", "2026")).toBe("2025");
        expect(dateParam("month", "2025-12")).toBe("2025-12-01");
    });

    it("labels keys in UTC", () => {
        expect(shortLabel("day", "2026-12-13")).toBe("Dec 13");
        expect(shortLabel("month", "2026-12")).toBe("Dec");
        expect(longLabel("month", "2026-12")).toBe("Dec 2026");
        expect(whenPhrase("day", "2026-12-13")).toBe("on Dec 13, 2026");
        expect(whenPhrase("month", "2026-12")).toBe("in December 2026");
        expect(whenPhrase("year", "2026")).toBe("in 2026");
    });
});
