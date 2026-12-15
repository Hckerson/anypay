import { userContact, userLabel } from "@/lib/users/format";
import type { ConsoleUser, UsersPage, UsersQuery, UsersStats } from "@/lib/types/users";

type Filter = Pick<UsersQuery, "q" | "roles" | "status" | "noTwoFactor">;

export const matchesFilter = (user: ConsoleUser, { q, roles, status, noTwoFactor }: Filter) => {
    const needle = q.toLowerCase();
    return (
        (roles.length === 0 || roles.includes(user.role)) &&
        (!status || user.status === status) &&
        (!noTwoFactor || !user.twoFactor) &&
        (!needle || user.fullName.toLowerCase().includes(needle) || userContact(user).toLowerCase().includes(needle) || (user.walletAddress?.includes(q) ?? false))
    );
};

const byName = (a: ConsoleUser, b: ConsoleUser) => userLabel(a).localeCompare(userLabel(b));

const byLastActive = (a: ConsoleUser, b: ConsoleUser) =>
    (a.minutesSinceActive ?? Number.POSITIVE_INFINITY) - (b.minutesSinceActive ?? Number.POSITIVE_INFINITY);

const byCreated = (a: ConsoleUser, b: ConsoleUser) => a.createdAt.localeCompare(b.createdAt);

export const sortUsers = (users: ConsoleUser[], { sort, order }: Pick<UsersQuery, "sort" | "order">) => {
    const direction = order === "asc" ? 1 : -1;
    const compare = sort === "name" ? byName : sort === "createdAt" ? byCreated : byLastActive;
    const known = users.filter((user) => sort !== "lastActive" || user.minutesSinceActive !== null);
    const never = users.filter((user) => sort === "lastActive" && user.minutesSinceActive === null);
    return [...known.sort((a, b) => compare(a, b) * direction || a.id.localeCompare(b.id) * direction), ...never];
};

export const samplePage = (users: ConsoleUser[], query: UsersQuery): UsersPage => {
    const matching = sortUsers(
        users.filter((user) => matchesFilter(user, query)),
        query,
    );
    return { users: matching.slice(query.offset, query.offset + query.limit), total: matching.length };
};

export const twoFactorCoverage = (users: ConsoleUser[]) => {
    const active = users.filter((user) => user.status === "ACTIVE");
    const without = active.filter((user) => !user.twoFactor).length;
    return {
        twoFactorPct: active.length ? Math.round(((active.length - without) / active.length) * 100) : 0,
        withoutTwoFactor: without,
    };
};

export const sampleStats = (users: ConsoleUser[]): UsersStats => {
    const count = (match: (user: ConsoleUser) => boolean) => users.filter(match).length;
    return {
        total: users.length,
        admins: count((user) => user.role === "ADMIN"),
        active: count((user) => user.status === "ACTIVE"),
        pending: count((user) => user.status === "PENDING"),
        suspended: count((user) => user.status === "SUSPENDED"),
        ...twoFactorCoverage(users),
    };
};
