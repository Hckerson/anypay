import { describe, expect, it } from "vitest";
import { USERS_ROUTE } from "@/lib/dashboard/constants";
import { backendRole, currentPage, filterHref, pageCount, pageHref, parseUsersQuery, usersHref } from "@/lib/users/query";

describe("parseUsersQuery", () => {
    it("falls back to the first page, name order, when nothing is set", () => {
        expect(parseUsersQuery({})).toEqual({
            offset: 0,
            limit: 20,
            q: "",
            roles: [],
            status: undefined,
            sort: "name",
            order: "asc",
            noTwoFactor: false,
        });
    });

    it("reads every filter, sort and page value from the URL", () => {
        expect(
            parseUsersQuery({ offset: "40", limit: "50", q: " ada ", role: "ADMIN", status: "PENDING", sort: "lastActive", order: "desc", tfa: "off" }),
        ).toEqual({ offset: 40, limit: 50, q: "ada", roles: ["ADMIN"], status: "PENDING", sort: "lastActive", order: "desc", noTwoFactor: true });
    });

    it("drops values the backend would refuse instead of failing the page", () => {
        const query = parseUsersQuery({ offset: "-3", limit: "500", role: "OWNER", status: "gone", sort: "email", order: "up" });
        expect(query).toMatchObject({ offset: 0, limit: 20, roles: [], status: undefined, sort: "name", order: "asc" });
    });
});

describe("usersHref", () => {
    const base = parseUsersQuery({});

    it("leaves defaults out of the URL", () => {
        expect(usersHref(base)).toBe(USERS_ROUTE);
    });

    it("keeps filters and sort when paging", () => {
        expect(pageHref({ ...base, q: "ada", sort: "lastActive" }, 3)).toBe(`${USERS_ROUTE}?q=ada&sort=lastActive&offset=40`);
    });

    it("returns to the first page when a filter changes", () => {
        expect(filterHref({ ...base, offset: 60 }, { roles: ["ADMIN"] })).toBe(`${USERS_ROUTE}?role=ADMIN`);
    });

    it("keeps both roles checked in the URL but asks the backend for neither", () => {
        const query = parseUsersQuery({ role: ["ADMIN", "USER", "OWNER"] });
        expect(query.roles).toEqual(["ADMIN", "USER"]);
        expect(backendRole(query)).toBeUndefined();
        expect(usersHref(query)).toBe(`${USERS_ROUTE}?role=ADMIN&role=USER`);
    });
});

describe("page maths", () => {
    it("counts at least one page and finds the current one", () => {
        expect(pageCount(0, 20)).toBe(1);
        expect(pageCount(143, 20)).toBe(8);
        expect(currentPage(40, 20)).toBe(3);
    });
});
