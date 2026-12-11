import { describe, expect, it } from "vitest";
import { remainingMinor } from "@/lib/receipt/remaining";

describe("remainingMinor", () => {
    it("subtracts exactly, beyond the safe integer range", () => {
        expect(remainingMinor("90071992547409930", "1")).toBe("90071992547409929");
    });

    it("floors at zero when the bill is paid or overpaid", () => {
        expect(remainingMinor("1000", "1000")).toBe("0");
        expect(remainingMinor("1000", "1500")).toBe("0");
    });

    it("rejects anything that isn't a whole minor-unit amount", () => {
        expect(() => remainingMinor("10.5", "1")).toThrow(RangeError);
    });
});
