import { z } from "zod";
import { sortOrderSchema, userResponseDtoSchema, userSortSchema } from "@/lib/contract/schemas";
import { USERS_ROUTE } from "@/lib/dashboard/constants";
import type { UserRole, UsersQuery } from "@/lib/types/users";
import {
    NO_TWO_FACTOR_VALUE,
    USERS_DEFAULT_ORDER,
    USERS_DEFAULT_SORT,
    USERS_MAX_PAGE_SIZE,
    USERS_PAGE_SIZE,
    USERS_PARAMS,
    USERS_QUERY_MAX_LENGTH,
    USERS_ROLES,
} from "@/lib/users/constants";

export type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

const wholeNumber = (min: number, max: number, fallback: number) =>
    z.coerce.number().int().min(min).max(max).catch(fallback);

const roleSchema = userResponseDtoSchema.shape.role;

const statusSchema = userResponseDtoSchema.shape.status.optional().catch(undefined);

export const parseUsersQuery = (params: SearchParams): UsersQuery => {
    const read = (name: string) => first(params[name]);
    return {
        offset: wholeNumber(0, Number.MAX_SAFE_INTEGER, 0).parse(read(USERS_PARAMS.offset) ?? 0),
        limit: wholeNumber(1, USERS_MAX_PAGE_SIZE, USERS_PAGE_SIZE).parse(read(USERS_PARAMS.limit) ?? USERS_PAGE_SIZE),
        q: (read(USERS_PARAMS.q) ?? "").trim().slice(0, USERS_QUERY_MAX_LENGTH),
        roles: USERS_ROLES.filter((role) => [params[USERS_PARAMS.role]].flat().some((value) => roleSchema.safeParse(value).data === role)),
        status: statusSchema.parse(read(USERS_PARAMS.status)),
        sort: userSortSchema.catch(USERS_DEFAULT_SORT).parse(read(USERS_PARAMS.sort) ?? USERS_DEFAULT_SORT),
        order: sortOrderSchema.catch(USERS_DEFAULT_ORDER).parse(read(USERS_PARAMS.order) ?? USERS_DEFAULT_ORDER),
        noTwoFactor: read(USERS_PARAMS.noTwoFactor) === NO_TWO_FACTOR_VALUE,
    };
};

export const usersHref = (query: UsersQuery, patch: Partial<UsersQuery> = {}): string => {
    const next = { ...query, ...patch };
    const params = new URLSearchParams();
    const set = (name: string, value: string | number | undefined) => {
        if (value !== undefined) params.append(name, String(value));
    };
    set(USERS_PARAMS.q, next.q || undefined);
    set(USERS_PARAMS.status, next.status);
    next.roles.forEach((role) => set(USERS_PARAMS.role, role));
    set(USERS_PARAMS.noTwoFactor, next.noTwoFactor ? NO_TWO_FACTOR_VALUE : undefined);
    set(USERS_PARAMS.sort, next.sort === USERS_DEFAULT_SORT ? undefined : next.sort);
    set(USERS_PARAMS.order, next.order === USERS_DEFAULT_ORDER ? undefined : next.order);
    set(USERS_PARAMS.offset, next.offset > 0 ? next.offset : undefined);
    set(USERS_PARAMS.limit, next.limit === USERS_PAGE_SIZE ? undefined : next.limit);
    const search = params.toString();
    return search ? `${USERS_ROUTE}?${search}` : USERS_ROUTE;
};

export const backendRole = (query: UsersQuery) => (query.roles.length === 1 ? query.roles[0] : undefined);

export const filterHref = (query: UsersQuery, patch: Partial<UsersQuery>) => usersHref(query, { ...patch, offset: 0 });

export const pageCount = (total: number, limit: number) => Math.max(1, Math.ceil(total / limit));

export const currentPage = (offset: number, limit: number) => Math.floor(offset / limit) + 1;

export const pageHref = (query: UsersQuery, page: number) => usersHref(query, { offset: (page - 1) * query.limit });

export const filterCount = (query: UsersQuery) => query.roles.length + (query.noTwoFactor ? 1 : 0);

export const isFiltered = (query: UsersQuery) => Boolean(query.q || query.roles.length || query.status || query.noTwoFactor);

export const toggleRole = (roles: UserRole[], role: UserRole, on: boolean): UserRole[] =>
    USERS_ROLES.filter((each) => (each === role ? on : roles.includes(each)));

export type UsersEmptyKind = "search" | "suspended" | "filters" | "none" | "pastEnd";

export const emptyKind = (query: UsersQuery, total: number): UsersEmptyKind => {
    if (total > 0) return "pastEnd";
    if (query.q) return "search";
    if (query.status === "SUSPENDED" && filterCount(query) === 0) return "suspended";
    return isFiltered(query) ? "filters" : "none";
};
