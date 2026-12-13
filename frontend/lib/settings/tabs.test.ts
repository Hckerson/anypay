import { describe, expect, it } from "vitest";
import { settingsTabOf, settingsTabSearch } from "@/lib/settings/tabs";

describe("settings tab in the URL", () => {
    it("reads a known tab and falls back to profile", () => {
        expect(settingsTabOf("password")).toBe("password");
        expect(settingsTabOf("nope")).toBe("profile");
        expect(settingsTabOf(null)).toBe("profile");
    });

    it("sets the tab and keeps other params", () => {
        expect(settingsTabSearch("?a=1&tab=profile", "session")).toBe("?a=1&tab=session");
        expect(settingsTabSearch("", "region")).toBe("?tab=region");
    });
});
