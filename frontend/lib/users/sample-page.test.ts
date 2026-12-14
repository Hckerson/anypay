import { describe, expect, it } from "vitest";
import { sampleUsers } from "@/lib/data/users";
import { toConsoleUser } from "@/lib/users/format";
import { parseUsersQuery } from "@/lib/users/query";
import { samplePage, sampleStats, sortUsers } from "@/lib/users/sample-page";

const NOW = Date.parse("2026-12-13T12:00:00.000Z");
const USERS = sampleUsers(NOW).map((user) => toConsoleUser(user, NOW));

describe("samplePage", () => {
    it("pages the sample set the way the backend pages users", () => {
        const page = samplePage(USERS, parseUsersQuery({ offset: "20" }));
        expect(page.total).toBe(143);
        expect(page.users).toHaveLength(20);
    });

    it("filters by role, status, two-factor and a name or email search", () => {
        const page = samplePage(USERS, parseUsersQuery({ role: "ADMIN", status: "ACTIVE", tfa: "off", q: "a" }));
        expect(page.users.every((u) => u.role === "ADMIN" && u.status === "ACTIVE" && !u.twoFactor)).toBe(true);
    });

    it("returns an empty page past the end, keeping the total", () => {
        const page = samplePage(USERS, parseUsersQuery({ offset: "400" }));
        expect(page).toEqual({ users: [], total: 143 });
    });
});

describe("sortUsers", () => {
    it("puts users who were never active last in both directions", () => {
        for (const order of ["asc", "desc"] as const) {
            const sorted = sortUsers(USERS, { sort: "lastActive", order });
            const firstNever = sorted.findIndex((u) => u.minutesSinceActive === null);
            expect(sorted.slice(firstNever).every((u) => u.minutesSinceActive === null)).toBe(true);
        }
    });
});

describe("sampleStats", () => {
    it("adds statuses up to the total", () => {
        const stats = sampleStats(USERS);
        expect(stats.active + stats.pending + stats.suspended).toBe(stats.total);
        expect(stats.twoFactorPct).toBeGreaterThan(0);
    });
});
