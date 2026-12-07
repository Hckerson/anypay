import { afterEach, describe, expect, it, vi } from "vitest";
import { BUYER_API_ROUTES, BuyerApiError, createInvoice, getFxQuote, getInvoice, isBuyerSimulationMode } from "@/lib/buyer-flow/api";

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
});

describe("buyer API mode", () => {
    it("uses the simulator by default outside production", () => {
        vi.stubEnv("NEXT_PUBLIC_BUYER_API_MODE", "");
        vi.stubEnv("NODE_ENV", "test");
        expect(isBuyerSimulationMode()).toBe(true);
    });

    it("allows an explicit API or simulation mode override", () => {
        vi.stubEnv("NEXT_PUBLIC_BUYER_API_MODE", "api");
        expect(isBuyerSimulationMode()).toBe(false);
        vi.stubEnv("NEXT_PUBLIC_BUYER_API_MODE", "simulation");
        expect(isBuyerSimulationMode()).toBe(true);
    });

    it("loads fixture invoices through local data in simulation mode", async () => {
        vi.stubEnv("NEXT_PUBLIC_BUYER_API_MODE", "simulation");
        const fetchMock = vi.fn();
        vi.stubGlobal("fetch", fetchMock);
        const invoice = await getInvoice("TST-DEMO");
        expect(invoice.id).toBe("TST-DEMO");
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("does not silently turn a simulated mainnet invoice into devnet", async () => {
        vi.useFakeTimers();
        vi.stubEnv("NEXT_PUBLIC_BUYER_API_MODE", "simulation");
        const result = createInvoice({
            amountMinor: "25000000",
            currency: "NGN",
            destination: "7mAPy6UhQ3Jk2wYvGqF8Fdm8nRvKxSVUQ9TsszBqWwX",
            network: "mainnet",
            idempotencyKey: "06d4d552-a873-4f90-b939-fdb6e0eae335",
        });
        const rejection = expect(result).rejects.toThrow("Mainnet invoice creation is available only in API mode.");
        await vi.runAllTimersAsync();
        await rejection;
    });
});

describe("buyer API HTTP requests", () => {
    it("uses the configured default API origin and sends invoice idempotency", async () => {
        vi.stubEnv("NEXT_PUBLIC_BUYER_API_MODE", "api");
        const invoice = {
            id: "808e36e9-554b-45d0-8c8f-cfe0040045c5",
            status: "OPEN",
            network: "DEVNET",
            fiatCurrency: "NGN",
            fiatMinor: "25000000",
            usdcTargetMinor: "163398692",
            destination: "7mAPy6UhQ3Jk2wYvGqF8Fdm8nRvKxSVUQ9TsszBqWwX",
            reference: "F3Uo7UnEkjHZg77s22r8SPeSPqedk2u2f7ECph7D9Xjm",
            checkoutPath: "/pay/808e36e9-554b-45d0-8c8f-cfe0040045c5",
        };
        const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ data: invoice }), { status: 200 }));
        vi.stubGlobal("fetch", fetchMock);

        const created = await createInvoice({
            amountMinor: "25000000",
            currency: "NGN",
            destination: invoice.destination,
            network: "devnet",
            idempotencyKey: "06d4d552-a873-4f90-b939-fdb6e0eae335",
        });

        expect(fetchMock).toHaveBeenCalledWith(
            "http://localhost:8080/api/invoices",
            expect.objectContaining({
                method: "POST",
                headers: expect.objectContaining({
                    "Idempotency-Key": "06d4d552-a873-4f90-b939-fdb6e0eae335",
                }),
            }),
        );
        expect(created.id).toBe(invoice.id);
        expect(created.checkoutUrl).toBe(invoice.checkoutPath);
        expect(created.solanaPayUrl).toContain("spl-token=4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU");
        expect(created.blinkUrl).toBe("");
    });

    it("uses the FX endpoint and surfaces HTTP errors instead of falling back to fixtures", async () => {
        vi.stubEnv("NEXT_PUBLIC_BUYER_API_MODE", "api");
        const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: "FX service is unavailable" }), { status: 503 }));
        vi.stubGlobal("fetch", fetchMock);

        await expect(getFxQuote("USD", "15000")).rejects.toMatchObject({
            name: "BuyerApiError",
            status: 503,
            message: "FX service is unavailable",
        });
        expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining(`${BUYER_API_ROUTES.fx}?currency=USD&fiatMinor=15000`), expect.objectContaining({ method: "GET", cache: "no-store" }));
    });

    it("reports network failures with the API origin", async () => {
        vi.stubEnv("NEXT_PUBLIC_BUYER_API_MODE", "api");
        vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));

        await expect(getInvoice("invoice-id")).rejects.toBeInstanceOf(BuyerApiError);
        await expect(getInvoice("invoice-id")).rejects.toThrow("http://localhost:8080/api");
    });
});
