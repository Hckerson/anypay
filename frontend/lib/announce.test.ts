import { describe, expect, it, vi } from "vitest";
import {
    announce,
    readAnnouncement,
    readServerAnnouncement,
    subscribeAnnouncements,
} from "@/lib/announce";

describe("announce", () => {
    it("routes each message to its own politeness", () => {
        announce("Saved");
        announce("Payment failed", "assertive");
        expect(readAnnouncement("polite").message).toBe("Saved");
        expect(readAnnouncement("assertive").message).toBe("Payment failed");
    });

    it("changes the snapshot when the same message repeats", () => {
        announce("Copied");
        const first = readAnnouncement("polite");
        announce("Copied");
        const second = readAnnouncement("polite");
        expect(second).not.toBe(first);
        expect(second.count).toBe(first.count + 1);
    });

    it("keeps the other region's snapshot stable", () => {
        const assertive = readAnnouncement("assertive");
        announce("Updated");
        expect(readAnnouncement("assertive")).toBe(assertive);
    });

    it("notifies subscribers until they unsubscribe", () => {
        const notify = vi.fn();
        const unsubscribe = subscribeAnnouncements(notify);
        announce("One");
        unsubscribe();
        announce("Two");
        expect(notify).toHaveBeenCalledTimes(1);
    });

    it("renders empty on the server", () => {
        expect(readServerAnnouncement().message).toBe("");
    });
});
