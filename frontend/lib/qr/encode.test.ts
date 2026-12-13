import { describe, expect, it } from "vitest";
import { checkQrUrl } from "@/lib/qr/check";
import { decodeQr, encodeQr } from "@/lib/qr/encode";

describe("encodeQr", () => {
    it("decodes back to the exact text", () => {
        const url = "https://anypay.dev/pay/4f2c9a1e-7b3d-4c8a-9e21-6d5f0b8a3c17";
        const code = encodeQr(url);
        expect(code.size).toBe(code.version * 4 + 17);
        expect(decodeQr(code.modules)).toBe(url);
    });

    it("flags localhost and plain http", () => {
        expect(checkQrUrl("http://localhost:3000/pay/1").map((issue) => issue.id)).toContain("local");
        expect(checkQrUrl("http://anypay.dev/pay/1").map((issue) => issue.id)).toContain("http");
    });
});
