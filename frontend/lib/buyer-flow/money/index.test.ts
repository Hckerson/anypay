import { describe, expect, it } from "vitest";
import { formatAmountInput, parseDecimalToInteger } from "@/lib/buyer-flow/money";

describe("amount input formatting", () => {
  it.each([
    ["250000", "250,000"],
    ["1234567.89", "1,234,567.89"],
    ["1,234,567.89", "1,234,567.89"],
    ["12.", "12."],
    ["", ""],
    ["12.3.4", "12.3.4"],
  ])("formats %s as %s", (input, expected) => {
    expect(formatAmountInput(input)).toBe(expected);
  });

  it("parses grouped amounts using the same numeric value", () => {
    expect(parseDecimalToInteger(formatAmountInput("1234567.89"), 2)).toBe("123456789");
  });
});
