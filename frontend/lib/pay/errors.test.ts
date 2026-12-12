import { describe, expect, it } from "vitest";
import { HttpError } from "@/lib/api-client";
import { REQUEST_FAILED } from "@/lib/constants";
import { FIELD_ERROR_COPY, PAY_ACTION, PAY_ERROR_COPY } from "@/lib/pay/constants";
import { fieldMessagesOf, payErrorOf, shouldRetry } from "./errors";

const apiError = (status: number, body: object, retryAfter: number | null = null) =>
    new HttpError(
        status,
        { statusCode: status, error: "x", message: "raw", timestamp: "t", ...body },
        retryAfter,
    );

describe("payErrorOf", () => {
    it.each([
        ["SPONSOR_UNAVAILABLE", 503, PAY_ACTION.payOwnFee],
        ["ROUTING_UNAVAILABLE", 503, PAY_ACTION.retry],
        ["ROUTE_UNAVAILABLE", 503, PAY_ACTION.pickAnotherToken],
        ["RATE_LIMITED", 429, PAY_ACTION.wait],
        ["INSUFFICIENT_BALANCE", 422, PAY_ACTION.replan],
        ["QUOTE_EXPIRED", 410, PAY_ACTION.requote],
    ] as const)("maps %s to its HANDOFF §3 action", (code, status, action) => {
        const result = payErrorOf(apiError(status, { code }));

        expect(result).toMatchObject({ code, status, action });
        expect(result.message).toBe(PAY_ERROR_COPY[code]);
    });

    it("prefers retryAfter from the body, else the header", () => {
        expect(
            payErrorOf(apiError(429, { code: "RATE_LIMITED", retryAfter: 7 }, 3)).retryAfter,
        ).toBe(7);
        expect(payErrorOf(apiError(429, { code: "RATE_LIMITED" }, 3)).retryAfter).toBe(3);
    });

    it("treats a bare 429 as RATE_LIMITED", () => {
        expect(payErrorOf(new HttpError(429, null, 5))).toMatchObject({
            code: "RATE_LIMITED",
            retryAfter: 5,
            action: PAY_ACTION.wait,
        });
    });

    it("keeps field errors from a VALIDATION response", () => {
        const fields = [{ field: "legs.1.outUsdcMinor", reason: "INVALID" }];

        expect(payErrorOf(apiError(422, { code: "VALIDATION", fields }))).toMatchObject({
            fields,
            action: PAY_ACTION.fixFields,
        });
    });

    it("falls back to the server message when there is no code", () => {
        expect(payErrorOf(apiError(500, {}))).toMatchObject({
            code: null,
            message: "raw",
            action: PAY_ACTION.none,
        });
    });

    it("handles a non-HTTP error", () => {
        expect(payErrorOf(new Error("rejected"))).toMatchObject({
            code: null,
            status: null,
            message: "rejected",
        });
        expect(payErrorOf("weird").message).toBe(REQUEST_FAILED);
    });
});

describe("shouldRetry", () => {
    it("retries network and 5xx errors up to the limit", () => {
        expect(shouldRetry(0, new Error("offline"))).toBe(true);
        expect(shouldRetry(0, apiError(503, { code: "ROUTING_UNAVAILABLE" }))).toBe(true);
        expect(shouldRetry(2, new Error("offline"))).toBe(false);
    });

    it("never retries 4xx or a missing fee sponsor", () => {
        expect(shouldRetry(0, apiError(429, { code: "RATE_LIMITED" }))).toBe(false);
        expect(shouldRetry(0, apiError(422, { code: "VALIDATION" }))).toBe(false);
        expect(shouldRetry(0, apiError(503, { code: "SPONSOR_UNAVAILABLE" }))).toBe(false);
    });
});

describe("fieldMessagesOf", () => {
    it("gives every failing field its plain-words reason", () => {
        expect(
            fieldMessagesOf([
                { field: "fiatMinor", reason: "BELOW_MIN" },
                { field: "destination", reason: "INVALID_ADDRESS" },
                { field: "network", reason: "NETWORK_DISABLED" },
                { field: "legs.1.outUsdcMinor", reason: "INVALID" },
            ]),
        ).toEqual({
            fiatMinor: FIELD_ERROR_COPY.BELOW_MIN,
            destination: FIELD_ERROR_COPY.INVALID_ADDRESS,
            network: FIELD_ERROR_COPY.NETWORK_DISABLED,
            "legs.1.outUsdcMinor": FIELD_ERROR_COPY.INVALID,
        });
    });

    it("keeps the first reason when a field fails twice", () => {
        expect(
            fieldMessagesOf([
                { field: "fiatMinor", reason: "ABOVE_MAX" },
                { field: "fiatMinor", reason: "INVALID" },
            ]),
        ).toEqual({ fiatMinor: FIELD_ERROR_COPY.ABOVE_MAX });
    });
});
