import { describe, expect, it } from "vitest";
import { validateInvoice, type InvoiceFormValues } from "@/lib/validations/invoice";

const WALLET = "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM";

const values = (overrides: Partial<InvoiceFormValues> = {}): InvoiceFormValues => ({
    fiatCurrency: "NGN",
    fiatMinor: "25,000",
    destination: WALLET,
    note: "",
    network: "DEVNET",
    ...overrides,
});

const LIMIT = { minMinor: "10000", maxMinor: "100000000" };

describe("validateInvoice", () => {
    it("turns the typed amount into minor units and drops an empty note", () => {
        expect(validateInvoice(values(), LIMIT)).toEqual({
            ok: true,
            input: { fiatCurrency: "NGN", fiatMinor: "2500000", destination: WALLET, network: "DEVNET" },
        });
    });

    it("names the smallest bill in the chosen currency", () => {
        const result = validateInvoice(values({ fiatMinor: "50" }), LIMIT);
        expect(result).toEqual({ ok: false, errors: { fiatMinor: "The smallest bill is ₦100.00." } });
    });

    it("flags a bad address and an unreadable amount together", () => {
        const result = validateInvoice(values({ fiatMinor: "abc", destination: "nope" }), LIMIT);
        expect(result.ok).toBe(false);
        if (!result.ok) expect(Object.keys(result.errors).sort()).toEqual(["destination", "fiatMinor"]);
    });

    it("lets the server check limits when none are known", () => {
        expect(validateInvoice(values({ fiatMinor: "5" }), null).ok).toBe(true);
    });
});
