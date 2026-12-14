import { describe, expect, it } from "vitest";
import { browseUrl, byPreference } from "@/lib/wallet/links";

describe("browseUrl", () => {
    it("encodes the page and the origin into the wallet's universal link", () => {
        expect(
            browseUrl(
                "Phantom",
                "https://anypay.app/pay/abc?token=x",
                "https://anypay.app",
            ),
        ).toBe(
            "https://phantom.com/ul/browse/https%3A%2F%2Fanypay.app%2Fpay%2Fabc%3Ftoken%3Dx?ref=https%3A%2F%2Fanypay.app",
        );
    });

    it("uses Solflare's versioned browse path", () => {
        expect(browseUrl("Solflare", "https://a.b/c", "https://a.b")).toMatch(
            /^https:\/\/solflare\.com\/ul\/v1\/browse\//,
        );
    });
});

describe("byPreference", () => {
    it("puts Phantom and Solflare first, then the rest by name", () => {
        const names = ["Backpack", "Solflare", "Glow", "Phantom"]
            .map((name) => ({ name }))
            .sort(byPreference)
            .map(({ name }) => name);
        expect(names).toEqual(["Phantom", "Solflare", "Backpack", "Glow"]);
    });
});
