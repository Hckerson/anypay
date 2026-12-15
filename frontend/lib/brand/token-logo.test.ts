import { describe, expect, it } from "vitest";
import { optimizableLogo } from "@/lib/brand/token-logo";

describe("optimizableLogo", () => {
    it("accepts the CoinGecko and GeckoTerminal logo hosts", () => {
        expect(optimizableLogo("https://coin-images.coingecko.com/coins/images/28600/large/bonk.jpg?1696527587")).toBe(true);
        expect(optimizableLogo("https://assets.geckoterminal.com/po6dln31jkfpomb4thcsne6zyyt1")).toBe(true);
    });

    it("leaves unknown hosts, other paths, ports and plain http unoptimized", () => {
        expect(optimizableLogo("https://img.example.com/bonk.png")).toBe(false);
        expect(optimizableLogo("https://coin-images.coingecko.com/other/bonk.png")).toBe(false);
        expect(optimizableLogo("https://assets.geckoterminal.com:8443/logo")).toBe(false);
        expect(optimizableLogo("http://assets.geckoterminal.com/logo")).toBe(false);
    });

    it("leaves relative and malformed sources unoptimized", () => {
        expect(optimizableLogo("/brand/logo.png")).toBe(false);
        expect(optimizableLogo("not a url")).toBe(false);
    });
});
