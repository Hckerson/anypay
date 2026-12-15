import { describe, expect, it } from "vitest";
import { selfChangeKind } from "./mutations";

const admin = { role: "ADMIN", status: "ACTIVE" } as const;

describe("selfChangeKind (owner row 67)", () => {
    it("asks first when an admin demotes themself", () => {
        expect(selfChangeKind(true, admin, { role: "USER" })).toBe("demote");
    });

    it("asks first when an admin suspends themself or sets themself pending", () => {
        expect(selfChangeKind(true, admin, { status: "SUSPENDED" })).toBe("SUSPENDED");
        expect(selfChangeKind(true, admin, { status: "PENDING" })).toBe("PENDING");
    });

    it("lets a harmless change through without asking", () => {
        expect(selfChangeKind(true, admin, { role: "ADMIN" })).toBeNull();
        expect(selfChangeKind(true, { role: "ADMIN", status: "SUSPENDED" }, { status: "ACTIVE" })).toBeNull();
    });

    it("never asks about someone else", () => {
        expect(selfChangeKind(false, admin, { role: "USER" })).toBeNull();
        expect(selfChangeKind(false, admin, { status: "SUSPENDED" })).toBeNull();
    });
});
