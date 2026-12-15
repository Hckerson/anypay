import { describe, expect, it } from "vitest";
import { ago, toConsoleUser, userInitials, userLabel } from "@/lib/users/format";

const user = {
    id: "00000000-0000-4000-8000-000000000001",
    fullName: "Owen Adeyemi",
    email: "owen@larkfield.studio",
    walletAddress: null,
    phoneNumber: null,
    avatar: null,
    bio: null,
    role: "ADMIN" as const,
    status: "ACTIVE" as const,
    createdAt: "2024-03-09T10:00:00.000Z",
    updatedAt: "2024-03-09T10:00:00.000Z",
    lastActive: "2026-12-13T11:18:00.000Z",
};

const NOW = Date.parse("2026-12-13T12:00:00.000Z");

describe("ago", () => {
    it("words recency the way devl does", () => {
        expect([null, 3, 42, 180, 1440, 4320].map(ago)).toEqual(["Never", "Just now", "42 min ago", "3h ago", "Yesterday", "3d ago"]);
    });
});

describe("user labels", () => {
    it("takes initials from the name, or the email before the @", () => {
        expect(userInitials(user)).toBe("OA");
        expect(userInitials({ fullName: "", email: "lena.k@northpine.co" })).toBe("LK");
        expect(userLabel({ fullName: "", email: "lena@northpine.co" })).toBe("lena@northpine.co");
        expect(userLabel({ fullName: "", email: null, walletAddress: "9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin" })).toBe("9xQe…VFin");
    });
});

describe("toConsoleUser", () => {
    it("adds recency, the joined date and activity on top of the API shape", () => {
        const row = toConsoleUser(user, NOW);
        expect(row).toMatchObject({ id: user.id, minutesSinceActive: 42, joined: "Mar 9, 2024" });
        expect(row.activity.at(-1)?.kind).toBe("join");
        expect(row.devices).toHaveLength(2);
    });

    it("treats a pending user as never active, with only the invite in their history", () => {
        const row = toConsoleUser({ ...user, status: "PENDING", lastActive: null }, NOW);
        expect(row.minutesSinceActive).toBeNull();
        expect(row.activity.map((a) => a.kind)).toEqual(["invite"]);
    });
});
