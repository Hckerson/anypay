import { UsersRegionError } from "@/components/features/users-region-error";
import { UsersConsole } from "@/components/sections/users-console";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import { getUsersPage, getUsersStats } from "@/lib/dashboard/users";
import type { UsersQuery } from "@/lib/types/users";
import { getSession } from "@/lib/utils/session";

export async function UsersRegion({ query }: { query: UsersQuery }) {
    const [page, stats, session] = await Promise.all([getUsersPage(query), getUsersStats(), getSession()]);
    if (!page.ok) return <UsersRegionError title={USERS_COPY.error.users} message={page.message} />;
    const counts = stats.ok
        ? { all: stats.data.total, ACTIVE: stats.data.active, PENDING: stats.data.pending, SUSPENDED: stats.data.suspended }
        : null;
    return <UsersConsole page={page.data} query={query} counts={counts} currentUserId={session?.sub ?? ""} />;
}
