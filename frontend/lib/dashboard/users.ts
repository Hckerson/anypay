import "server-only";
import { cache } from "react";
import { z } from "zod";
import { backendFetch } from "@/lib/api-server";
import { REQUEST_FAILED } from "@/lib/constants";
import { routes } from "@/lib/contract/routes";
import { userCountResponseDtoSchema, userResponseDtoSchema, type UserResponseDto } from "@/lib/contract/schemas";
import { sampleUsers } from "@/lib/data/users";
import type { ActionResult } from "@/lib/types/api";
import type { ConsoleUser, Loaded, UserLookup, UserRole, UserStatus, UsersPage, UsersQuery, UsersStats } from "@/lib/types/users";
import { USERS_MAX_PAGE_SIZE } from "@/lib/users/constants";
import { toConsoleUser } from "@/lib/users/format";
import { backendRole } from "@/lib/users/query";
import { samplePage, sampleStats, twoFactorCoverage } from "@/lib/users/sample-page";
import { toActionResult } from "@/lib/utils/action-result";
import { samplesOn } from "@/lib/utils/samples";

const userListSchema = z.array(userResponseDtoSchema);

const MISSING_STATUSES: ReadonlySet<number> = new Set([400, 404, 422]);

type Filter = { q?: string; role?: UserRole; status?: UserStatus };

const sampleConsoleUsers = (now: number) => sampleUsers(now).map((user) => toConsoleUser(user, now));

const readList = async (query: Parameters<typeof routes.usersFindAll>[0]) =>
    toActionResult(await backendFetch(routes.usersFindAll(query)), userListSchema);

const readCount = async (filter: Filter = {}) =>
    toActionResult(await backendFetch(routes.usersCount(filter)), userCountResponseDtoSchema);

const refusal = (results: ActionResult<unknown>[]): { ok: false; message: string } => {
    const failed = results.find((result) => !result.ok);
    return { ok: false, message: failed && !failed.ok ? failed.message : REQUEST_FAILED };
};

const withSamples = async <T>(live: () => Promise<Loaded<T>>, sample: () => T): Promise<Loaded<T>> => {
    const result = await live().catch((): Loaded<T> => ({ ok: false, message: REQUEST_FAILED }));
    return result.ok || !samplesOn() ? result : { ok: true, data: sample() };
};

export const getUsersPage = (query: UsersQuery): Promise<Loaded<UsersPage>> => {
    const now = Date.now();
    const filter = { q: query.q || undefined, role: backendRole(query), status: query.status };
    return withSamples(
        async () => {
            const [list, count] = await Promise.all([
                readList({ ...filter, limit: query.limit, offset: query.offset, sort: query.sort, order: query.order }),
                readCount(filter),
            ]);
            if (!list.ok || !count.ok) return refusal([list, count]);
            const users: ConsoleUser[] = list.data.map((user) => toConsoleUser(user, now));
            return {
                ok: true,
                data: {
                    users: query.noTwoFactor ? users.filter((user) => !user.twoFactor) : users,
                    total: count.data.total,
                },
            };
        },
        () => samplePage(sampleConsoleUsers(now), query),
    );
};

export const getUsersStats = cache((): Promise<Loaded<UsersStats>> => {
    const now = Date.now();
    return withSamples(
        async () => {
            const [total, admins, pending, suspended, active] = await Promise.all([
                readCount(),
                readCount({ role: "ADMIN" }),
                readCount({ status: "PENDING" }),
                readCount({ status: "SUSPENDED" }),
                readList({ status: "ACTIVE", limit: USERS_MAX_PAGE_SIZE, offset: 0 }),
            ]);
            if (!total.ok || !admins.ok || !pending.ok || !suspended.ok || !active.ok)
                return refusal([total, admins, pending, suspended, active]);
            return {
                ok: true,
                data: {
                    total: total.data.total,
                    admins: admins.data.total,
                    pending: pending.data.total,
                    suspended: suspended.data.total,
                    active: total.data.total - pending.data.total - suspended.data.total,
                    ...twoFactorCoverage(active.data.map((user) => toConsoleUser(user, now))),
                },
            };
        },
        () => sampleStats(sampleConsoleUsers(now)),
    );
});

const sampleUser = (id: string, now: number): UserLookup => {
    const user = sampleUsers(now).find((each) => each.id === id);
    return user ? { ok: true, data: toConsoleUser(user, now) } : null;
};

const userIdSchema = z.guid();

const readUser = async (id: string): Promise<ActionResult<UserResponseDto>> => {
    if (!userIdSchema.safeParse(id).success) return { ok: false, status: 404, message: REQUEST_FAILED };
    return backendFetch(routes.usersFindOne(id))
        .then((upstream) => toActionResult(upstream, userResponseDtoSchema))
        .catch(() => ({ ok: false, status: 503, message: REQUEST_FAILED }));
};

export const getUser = cache(async (id: string): Promise<UserLookup> => {
    const now = Date.now();
    const result = await readUser(id);
    if (result.ok) return { ok: true, data: toConsoleUser(result.data, now) };
    if (samplesOn()) return sampleUser(id, now);
    return MISSING_STATUSES.has(result.status) ? null : { ok: false, message: result.message };
});
