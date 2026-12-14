import { describe, expect, it } from "vitest";
import { requestedMints, runnableMints } from "@/lib/pay/safety-queue";

const MINTS = ["a", "b", "c", "d", "e"];

describe("requestedMints", () => {
    it("takes the first rows up to the limit plus any checked by hand", () => {
        expect(requestedMints(MINTS, 2, new Set())).toEqual(["a", "b"]);
        expect(requestedMints(MINTS, 2, new Set(["e"]))).toEqual([
            "a",
            "b",
            "e",
        ]);
    });

    it("keeps server order when a manual check is inside the limit", () => {
        expect(requestedMints(MINTS, 3, new Set(["b"]))).toEqual([
            "a",
            "b",
            "c",
        ]);
    });
});

describe("runnableMints", () => {
    it("runs at most the concurrency of unsettled requests, in order", () => {
        const settled = (mint: string) => mint === "a";
        expect([...runnableMints(["a", "b", "c", "d"], settled, 2)]).toEqual([
            "b",
            "c",
        ]);
    });

    it("runs nothing once every request has settled", () => {
        expect(runnableMints(["a"], () => true, 2).size).toBe(0);
    });
});
