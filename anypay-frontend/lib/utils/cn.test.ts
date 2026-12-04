import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils/cn";

describe("cn", () => {
    it("keeps a project type size beside a project text colour", () => {
        expect(cn("text-label text-text")).toBe("text-label text-text");
    });

    it("lets a later type size win over an earlier one", () => {
        expect(cn("text-caption", "text-label")).toBe("text-label");
    });

    it("drops falsy values and flattens arrays", () => {
        const active = false;
        expect(cn("px-2", active && "bg-accent", ["py-1", null])).toBe(
            "px-2 py-1",
        );
    });

    it("lets a passed size replace a project size key", () => {
        expect(
            cn("h-nav-item w-sidebar", "h-control-lg w-sidebar-mobile"),
        ).toBe("h-control-lg w-sidebar-mobile");
    });

    it("resolves a state-driven class when the component passes its state", () => {
        const merged = cn("px-2", (state: { open: boolean }) =>
            state.open ? "px-4" : undefined,
        );
        expect(typeof merged).toBe("function");
        expect(
            (merged as (s: { open: boolean }) => string)({ open: true }),
        ).toBe("px-4");
    });
});
