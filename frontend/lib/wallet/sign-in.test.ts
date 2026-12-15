import { describe, expect, it } from "vitest";
import { isRejection, toBase64 } from "@/lib/wallet/sign-in";

describe("wallet sign-in helpers", () => {
    it("encodes bytes as standard base64", () => {
        expect(toBase64(new TextEncoder().encode("hello"))).toBe("aGVsbG8=");
        expect(toBase64(new Uint8Array([255, 254]))).toBe("//4=");
    });

    it("spots a declined request, wrapped or not", () => {
        expect(isRejection(Object.assign(new Error("x"), { code: 4001 }))).toBe(true);
        expect(isRejection({ error: new Error("User rejected the request.") })).toBe(true);
        expect(isRejection(new Error("Network down"))).toBe(false);
    });
});
