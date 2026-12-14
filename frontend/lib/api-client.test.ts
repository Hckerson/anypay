import { beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import type { UserResponseDto } from "@/lib/contract/schemas";
import { routes } from "@/lib/contract/routes";
import { API_BASE_URL } from "@/lib/constants";
import type { ApiResponse } from "@/lib/types/api";
import { HttpError, parseRetryAfter, query } from "./api-client";

const fetchMock = vi.fn<typeof fetch>();

const envelope = <T>(data: T): ApiResponse<T> => ({
    statusCode: 200,
    message: "Success",
    timestamp: "2026-09-06T00:00:00.000Z",
    data,
});

const reply = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status });

beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
});

describe("browser transport", () => {
    it("rejects a failed request instead of fabricating a success", async () => {
        fetchMock.mockRejectedValue(new Error("network is down"));

        await expect(query.get(routes.usersFindAll())).rejects.toThrow(
            "network is down",
        );
    });

    it("rejects a non-2xx response with its status and body", async () => {
        fetchMock.mockResolvedValue(reply({ message: "Conflict" }, 409));

        await expect(query.get(routes.usersFindAll())).rejects.toMatchObject(
            new HttpError(409, { message: "Conflict" }),
        );
    });

    it("keeps the Retry-After header on a 429 as retryAfter", async () => {
        fetchMock.mockResolvedValue(
            new Response(JSON.stringify({ code: "RATE_LIMITED" }), {
                status: 429,
                headers: { "Retry-After": "9" },
            }),
        );

        await expect(query.get(routes.usersFindAll())).rejects.toMatchObject({
            status: 429,
            retryAfter: 9,
        });
    });

    it("reads Retry-After as seconds or an HTTP date, else null", () => {
        const now = Date.parse("2026-12-10T00:00:00Z");

        expect(parseRetryAfter("12", now)).toBe(12);
        expect(parseRetryAfter("Thu, 10 Dec 2026 00:00:30 GMT", now)).toBe(30);
        expect(parseRetryAfter("soon", now)).toBeNull();
        expect(parseRetryAfter(null, now)).toBeNull();
    });

    it("returns the envelope the backend actually sent", async () => {
        const users = [{ id: "user-1" }] as UserResponseDto[];
        fetchMock.mockResolvedValue(reply(envelope(users)));

        const response = await query.get(routes.usersFindAll());

        expect(response.data).toEqual(users);
        expect(response.statusCode).toBe(200);
    });

    it("passes the method and url straight through", async () => {
        fetchMock.mockResolvedValue(reply(envelope(null)));

        await query.delete(routes.usersRemove("user-1"));

        expect(fetchMock).toHaveBeenCalledWith(
            `${API_BASE_URL}/api/users/user-1`,
            expect.objectContaining({ method: "DELETE" }),
        );
    });

    it("infers the response type carried by the endpoint", () => {
        const findOne = () => query.get(routes.usersFindOne("user-1"));
        const findAll = () => query.get(routes.usersFindAll());

        expectTypeOf(findOne).returns.resolves.toEqualTypeOf<
            ApiResponse<UserResponseDto>
        >();
        expectTypeOf(findAll).returns.resolves.toEqualTypeOf<
            ApiResponse<UserResponseDto[]>
        >();
    });
});
