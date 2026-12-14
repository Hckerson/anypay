import { afterEach, describe, expect, it } from "vitest";
import { recordServerTime, resetServerClock, serverNow } from "./server-clock";

const SERVER = "2026-12-12T10:00:00.000Z";
const SERVER_MS = Date.parse(SERVER);

afterEach(resetServerClock);

describe("server clock", () => {
    it("reads the local clock until a server time is recorded", () => {
        expect(serverNow(1_000)).toBe(1_000);
    });

    it("corrects a browser clock that runs ahead of the server", () => {
        const sentAt = SERVER_MS + 30_000;
        recordServerTime(SERVER, sentAt, sentAt + 200);

        expect(serverNow(sentAt + 200)).toBe(SERVER_MS + 100);
    });

    it("corrects a browser clock that runs behind the server", () => {
        const sentAt = SERVER_MS - 45_000;
        recordServerTime(SERVER, sentAt, sentAt);

        expect(serverNow(sentAt + 1_000)).toBe(SERVER_MS + 1_000);
    });

    it("ignores a missing or unparseable timestamp", () => {
        recordServerTime(undefined, 0, 0);
        recordServerTime("not a date", 0, 0);

        expect(serverNow(5_000)).toBe(5_000);
    });
});
